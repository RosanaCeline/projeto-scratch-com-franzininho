import { useEffect, useMemo, useRef, useState } from 'react';

import { ASSUNTOS } from '../data/subjects.js';
import { MAX_CMD, CUSTO_CHOQUE } from '../game/constants.js';
import { simular } from '../game/movement.js';

import useNavigationArduino from '../hooks/useNavigationArduino.js';
import Dialogo from './Dialogo.jsx';
import PixelRobot from './PixelRobot.jsx';
import Estrelas from './Estrelas.jsx';

/* =========================================================
   Constantes visuais (iguais às do canvas legado)
========================================================= */

const NAVY = '#0d0d6b';
const VERMELHO = '#e5484d';
const VERDE = '#1f9d61';
const AZUL = '#4aa8ff';
const AZUL_TRILHA = '#2a7fd4';
const AMARELO_SOMBRA = '#e0a800';
const TUTORIAL_STORAGE_KEY = 'screm_tutorial_mapa_visto';

const DIRECOES = {
  cima: '↑',
  baixo: '↓',
  esquerda: '←',
  direita: '→'
};

const NOMES_TERRENO = {
  v: 'vermelho (perde o passo)',
  a: 'azul (escorrega)',
  y: 'amarelo (choque)',
  g: 'verde (atalho)',
  o: 'obstáculo'
};

const TERRENOS = [
  { tipo: 'v', nome: 'Vermelho', regra: 'Perde o passo: fica parado.' },
  { tipo: 'a', nome: 'Azul', regra: 'Água: escorrega uma casa a mais.' },
  { tipo: 'y', nome: 'Amarelo', regra: `Choque: custa ${CUSTO_CHOQUE} passos extras.` },
  { tipo: 'g', nome: 'Verde', regra: 'Atalho: leva ao outro verde.' }
];

/* =========================================================
   Geometria e cores da trilha
========================================================= */

// Mesma conta do canvas: espaço entre casas = 2% do lado do tabuleiro.
function geometriaGrade(n) {
  const gap = 2;
  const cel = (100 - gap * (n - 1)) / n;

  return {
    gap,
    cel,
    centro: indice => ({
      x: (indice % n) * (cel + gap) + cel / 2,
      y: Math.floor(indice / n) * (cel + gap) + cel / 2
    })
  };
}

// Os eventos vindos de movement.js são: perdeu, bloqueio, agua, agua_parada,
// choque, agua_choque, atalho (e combinações com _atalho).
const ehTeleporte = ev => Boolean(ev?.includes('atalho'));
const ehAgua = ev => Boolean(ev?.startsWith('agua'));

// Inclinação do corpo ao escorregar: o pé vai na frente, o corpo vai para trás.
const INCLINACAO_AGUA = { direita: '-16deg', esquerda: '16deg', cima: '10deg', baixo: '-10deg' };

// Casa vizinha na direção do comando (a casa de água em que o robô pisou).
function casaVizinha(indice, direcao, n) {
  if (direcao === 'direita') return indice + 1;
  if (direcao === 'esquerda') return indice - 1;
  if (direcao === 'baixo') return indice + n;
  return indice - n;
}

// Cor da linha da trilha sobre o tabuleiro.
function corTrilha(ev) {
  if (ev === 'bloqueio' || ev === 'perdeu') return VERMELHO;
  if (ehTeleporte(ev)) return VERDE;
  if (ev?.includes('agua')) return AZUL_TRILHA;
  return NAVY;
}

// Cor da bolinha de evento nos chips de comando.
function corChip(ev) {
  if (ev === 'bloqueio' || ev === 'perdeu') return VERMELHO;
  if (ev?.includes('agua')) return AZUL;
  if (ev?.includes('choque')) return AMARELO_SOMBRA;
  return VERDE;
}

// Texto que sobe da casa quando o passo tem um efeito (igual ao canvas).
// "perdeu" aparece na casa de onde o robô saiu; os demais, na casa de chegada.
function textoFlutuante(passo) {
  const ev = passo?.ev;

  if (!ev || ev === 'bloqueio') return null;

  if (ev === 'perdeu') {
    return { cel: passo.de, texto: 'Perdeu o passo!', cor: VERMELHO };
  }

  if (ehTeleporte(ev)) {
    return { cel: passo.para, texto: 'Teletransporte!', cor: VERDE };
  }

  if (ev === 'agua_parada') {
    return { cel: passo.para, texto: 'Água: parou aqui', cor: AZUL_TRILHA };
  }

  if (ev === 'agua') {
    return { cel: passo.para, texto: 'Escorregou!', cor: AZUL_TRILHA };
  }

  if (ev === 'choque' || ev === 'agua_choque') {
    return { cel: passo.para, texto: `+${CUSTO_CHOQUE} passos!`, cor: '#b07d00' };
  }

  return null;
}

/* =========================================================
   Tela do jogo
========================================================= */

// Texto da janela de acerto: em que missão está e se ainda dá para melhorar.
function textoAcerto({ estrelas, otimo, numero, total }) {
  const progresso = numero && total ? `Missão ${numero} de ${total} concluída. ` : '';

  if (estrelas >= 3) {
    return `${progresso}Você achou o melhor caminho!`;
  }

  return `${progresso}Dá para chegar com ${otimo} passos: tente de novo para ganhar as 3 estrelas.`;
}

export default function GameScreen({
  tela,
  game,
  som,
  telaCheiaAtiva = false,
  onAlternarSom,
  onTelaCheia
}) {
  const partida = game;

  const modalRef = useRef(null);
  useNavigationArduino(modalRef, Boolean(partida?.modal), partida?.modal?.tipo);

  const [tutorialAberto, setTutorialAberto] = useState(false);
  const tutorialModalRef = useRef(null);
  useNavigationArduino(tutorialModalRef, tutorialAberto, 'tutorial');

  // Abre o tutorial automaticamente na 1ª vez que entrar em qualquer mapa
  useEffect(() => {
    if (tela !== 'jogo' || !partida?.mapa) return;

    try {
      const jaViu = localStorage.getItem(TUTORIAL_STORAGE_KEY);
      if (!jaViu) {
        setTutorialAberto(true);
        localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
      }
    } catch {
      // Ignora caso o navegador bloqueie localStorage
    }
  }, [tela, partida?.mapa]);

  // Sempre o estado mais recente da partida dentro do listener de teclado.
  const partidaRef = useRef(partida);
  partidaRef.current = partida;

  useEffect(() => {
    if (tela !== 'jogo') return undefined;

    function handleKeyDown(event) {
      const partida = partidaRef.current;
      if (!partida) return;

      // Com uma janela aberta, quem cuida das teclas é o <dialog>
      // (Esc fecha, Enter/Espaço ativam o botão focado).
      if (tutorialAberto || partida.modal) return;

      // Não intercepta teclas enquanto o usuário digita em um campo.
      const elemento = event.target;

      if (
        elemento instanceof HTMLElement &&
        (
          elemento.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(elemento.tagName)
        )
      ) {
        return;
      }

      const tecla = event.key.toLowerCase();

      // Botões do cabeçalho (Sair, Ajuda, Som...) mantêm o Enter/Espaço nativo.
      const noCabecalho = elemento instanceof HTMLElement &&
        Boolean(elemento.closest('.scr-game-header'));

      const direcoes = {
        arrowup: 'cima',
        arrowdown: 'baixo',
        arrowleft: 'esquerda',
        arrowright: 'direita',
        w: 'cima',
        s: 'baixo',
        a: 'esquerda',
        d: 'direita'
      };

      if (direcoes[tecla]) {
        event.preventDefault();

        if (partida.podeEditar) {
          partida.adicionarMovimento(direcoes[tecla]);
        }

        return;
      }

      if (tecla === 'escape') {
        event.preventDefault();

        // Durante a execução o resultado abriria outra janela por cima.
        if (!partida.ocupado) {
          partida.setModal({ tipo: 'sair' });
        }

        return;
      }

      // Enter (teclado) ou Espaço (botão BT6 da placa) executam.
      if (tecla === 'enter' || tecla === ' ') {
        if (noCabecalho) return;

        event.preventDefault();

        if (partida.podeEditar) {
          partida.executar();
        }

        return;
      }

      if (tecla === 'backspace') {
        event.preventDefault();

        if (partida.podeEditar) {
          partida.apagarComando();
        }

        return;
      }

      if (tecla === 'delete') {
        event.preventDefault();

        if (partida.podeEditar) {
          partida.limparComandos();
        }

        return;
      }

      if (tecla === 'h' && partida.podeEditar) {
        event.preventDefault();
        partida.mostrarDica();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [tela, tutorialAberto]);

  const simulacao = useMemo(() => {
    if (!partida?.layout || !partida.sequencia.length) return null;

    return simular(
      partida.layout,
      partida.sequencia,
      partida.alvos
    );
  }, [partida?.layout, partida?.sequencia, partida?.alvos]);

  // ---------- textos flutuantes ----------
  // Cada vez que a execução avança um passo, sobe um texto na casa do efeito.
  const [flutuantes, setFlutuantes] = useState([]);
  const contadorFlutuante = useRef(0);
  const indiceExec = partida?.exec?.indice;

  useEffect(() => {
    if (!partida?.exec || !indiceExec) return;

    const info = textoFlutuante(partida.exec.passos?.[indiceExec - 1]);

    if (!info) return;

    const id = ++contadorFlutuante.current;

    setFlutuantes(lista => [...lista, { id, ...info }]);

    // some depois da animação (1100 ms, igual ao canvas)
    const timer = setTimeout(() => {
      setFlutuantes(lista => lista.filter(item => item.id !== id));
    }, 1100);

    return () => clearTimeout(timer);
  }, [indiceExec]);

  // Ao sair do jogo, descarta textos flutuantes que sobraram.
  useEffect(() => {
    if (tela !== 'jogo') setFlutuantes([]);
  }, [tela]);

  const passos = partida?.exec
    ? partida.exec.passos
    : simulacao?.passos || [];

  if (tela !== 'jogo' || !partida?.mapa || !partida.layout) {
    return null;
  }

  const { mapa, layout } = partida;

  const n = Math.sqrt(layout.rot.length);
  const geo = geometriaGrade(n);
  const posicao = partida.pos;
  const comandosBloqueados = partida.ocupado;
  const indiceAtual = partida.exec
    ? partida.exec.indice - 1
    : -1;

  const custo = partida.exec
    ? partida.exec.custo
    : simulacao?.custo || 0;

  const bloqueio = simulacao?.bloqueio ?? -1;

  // No teletransporte o robô aparece no destino sem deslizar (como no canvas).
  const passoAtual = partida.exec ? passos[indiceAtual] : null;
  const teleportando = Boolean(passoAtual && ehTeleporte(passoAtual.ev));

  // Água: escorrega (ev "agua*") ou só se desequilibra (ev "agua_parada").
  const naAgua = Boolean(passoAtual && ehAgua(passoAtual.ev));
  const escorregou = naAgua && passoAtual.ev !== 'agua_parada' && !teleportando;
  const efeitoRobo = !naAgua ? '' : escorregou ? 'escorrega' : 'balanca';
  const casaAgua = naAgua ? casaVizinha(passoAtual.de, passoAtual.dir, n) : -1;

  const assunto = ASSUNTOS.find(
    item => item.id === mapa.assunto
  );

  const totalMissoes = mapa.concluir || mapa.missoes.length;

  const modal = partida.modal;

  function fecharModal() {
    partida.setModal(null);
  }

  // Botão principal da janela.
  function acaoModal() {
    if (modal?.tipo === 'sucesso') {
      partida.proximaMissao();
      return;
    }

    if (modal?.tipo === 'sair') {
      partida.sair();
      return;
    }

    fecharModal();
  }

  // Esc / clique fora. Numa missão vencida, fechar = seguir em frente
  // (senão daria para executar de novo e contar o acerto outra vez).
  function cancelarModal() {
    if (modal?.tipo === 'sucesso') {
      partida.proximaMissao();
      return;
    }

    fecharModal();
  }

  const celulas = layout.rot.map((rotulo, indice) => {
    const inicio = indice === layout.inicio;

    return {
      indice,
      rotulo,
      inicio,
      alvo: partida.alvos.includes(indice),
      visitada: !inicio && partida.visitas.includes(indice),
      tipo: layout.obst[indice] ? 'o' : layout.tipo[indice]
    };
  });

  // Texto lido por leitores de tela para cada casa.
  function descreverCasa(celula) {
    const partes = [
      `Linha ${Math.floor(celula.indice / n) + 1}, coluna ${(celula.indice % n) + 1}`
    ];

    if (celula.rotulo) partes.push(String(celula.rotulo));
    if (NOMES_TERRENO[celula.tipo]) partes.push(NOMES_TERRENO[celula.tipo]);
    if (celula.inicio) partes.push('início');
    if (celula.indice === posicao) partes.push('robô aqui');

    return partes.join(', ');
  }

  const modalHumor = modal?.tipo === 'erro'
    ? 'triste'
    : modal?.tipo === 'sucesso'
      ? 'feliz'
      : 'normal';

  const modalTitulo = modal?.titulo || (
    modal?.tipo === 'erro'
      ? 'Não foi dessa vez'
      : modal?.tipo === 'dica'
        ? 'Dica'
        : modal?.tipo === 'sair'
          ? 'Sair do mapa?'
          : 'Muito bem!'
  );

  const modalTexto = modal?.tipo === 'sair'
    ? 'O progresso das missões já vencidas fica salvo, mas a missão atual recomeça.'
    : modal?.tipo === 'sucesso'
      ? textoAcerto(modal)
      : modal?.texto;

  const modalBotao = modal?.tipo === 'sucesso'
    ? (modal.ultima ? 'Ver resultado' : 'Próxima missão')
    : modal?.tipo === 'erro'
      ? 'Tentar de novo'
      : modal?.tipo === 'sair'
        ? 'Sair'
        : 'Continuar';

  return (
    <main className="scr-game" aria-label="Partida ScrEM">
      <header className="scr-game-header">
        <button
          className="scr-button secondary"
          type="button"
          onClick={partida.sair}
        >
          Sair
        </button>

        <div className="scr-game-progress">
          <div className="scr-game-progress-text">
            <strong>
              Missão {Math.min(partida.acertos + 1, totalMissoes)} de {totalMissoes}
            </strong>

            <span>{mapa.nome}</span>
          </div>

          <div
            className="scr-game-dots"
            role="img"
            aria-label={`${partida.acertos} de ${totalMissoes} missões concluídas`}
          >
            {Array.from({ length: totalMissoes }, (_, i) => (
              <i key={i} className={i < partida.acertos ? 'done' : ''} />
            ))}
          </div>

          {partida.streak >= 2 && (
            <span className="scr-game-streak">
              Sequência ×{partida.streak}
            </span>
          )}
        </div>

        <div className="scr-game-header-actions">
          <button
            className="scr-button secondary"
            type="button"
            onClick={() => setTutorialAberto(true)}
          >
            <span aria-hidden="true">? </span>Ajuda
          </button>

          <button
            className="scr-button secondary"
            type="button"
            aria-pressed={som}
            onClick={onAlternarSom}
          >
            Som <span aria-hidden="true">{som ? '✓' : '✕'}</span>
          </button>

          <button
            className="scr-button secondary"
            type="button"
            aria-pressed={telaCheiaAtiva}
            onClick={onTelaCheia}
          >
            Tela cheia
          </button>
        </div>
      </header>

      <div className="scr-game-layout">
        {/* ESQUERDA: Tabuleiro maximizado */}
        <section className="scr-game-board-card" aria-label="Tabuleiro">
          <div
            className="scr-game-board"
            style={{
              '--grid-size': n,
              '--cel': `${geo.cel}cqw`
            }}
          >
            <div
              className="scr-game-cells"
              role="list"
              aria-label={`Tabuleiro ${n} por ${n}`}
            >
              {celulas.map(celula => (
                <div
                  key={celula.indice}
                  role="listitem"
                  className={`scr-game-cell terrain-${celula.tipo} ${
                    celula.visitada ? 'visited' : ''
                  } ${celula.alvo ? 'target' : ''}`}
                >
                  <span className="scr-visually-hidden">
                    {descreverCasa(celula)}
                  </span>

                  {celula.rotulo && (
                    <span
                      aria-hidden="true"
                      style={{
                        '--fit': Math.min(1, 3.9 / String(celula.rotulo).length)
                      }}
                    >
                      {celula.rotulo}
                    </span>
                  )}

                  {celula.inicio && <small aria-hidden="true">INÍCIO</small>}
                </div>
              ))}
            </div>

            {passos.length > 0 && (
              <svg
                className="scr-game-path"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                {passos.map((passo, i) => {
                  const deIndice = passo.de ?? (i === 0 ? layout.inicio : passos[i - 1].para);
                  const paraIndice = passo.para ?? deIndice;

                  const origem = geo.centro(deIndice);
                  const destino = geo.centro(paraIndice);

                  const bloqueado = passo.ev === 'bloqueio';
                  const parado = paraIndice === deIndice;
                  const teleporte = ehTeleporte(passo.ev);
                  const cor = corTrilha(passo.ev);

                  if (bloqueado) {
                    return (
                      <circle
                        key={i}
                        cx={origem.x}
                        cy={origem.y}
                        r={geo.cel * 0.44}
                        fill="none"
                        stroke={VERMELHO}
                        strokeWidth={geo.cel * 0.07}
                      />
                    );
                  }

                  return (
                    <g key={i}>
                      {parado ? (
                        <circle
                          cx={destino.x}
                          cy={destino.y}
                          r={geo.cel * 0.42}
                          fill="none"
                          stroke={VERMELHO}
                          strokeWidth={geo.cel * 0.06}
                          opacity=".6"
                        />
                      ) : (
                        <>
                          <line
                            x1={origem.x}
                            y1={origem.y}
                            x2={destino.x}
                            y2={destino.y}
                            stroke={cor}
                            strokeWidth={geo.cel * 0.06}
                            strokeLinecap="round"
                            strokeDasharray={
                              teleporte
                                ? `${geo.cel * 0.09} ${geo.cel * 0.07}`
                                : undefined
                            }
                            opacity=".6"
                          />

                          <circle
                            cx={destino.x - geo.cel * 0.3}
                            cy={destino.y - geo.cel * 0.3}
                            r={geo.cel * 0.12}
                            fill={cor}
                          />

                          <text
                            x={destino.x - geo.cel * 0.3}
                            y={destino.y - geo.cel * 0.3}
                            fontSize={geo.cel * 0.15}
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {i + 1}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            <div
              className={`scr-game-robot-position ${teleportando ? 'instant' : ''} ${
                escorregou ? 'slide' : ''
              }`}
              style={{
                left: `${(posicao % n) * (geo.cel + geo.gap)}%`,
                top: `${Math.floor(posicao / n) * (geo.cel + geo.gap)}%`,
                width: `${geo.cel}%`,
                height: `${geo.cel}%`
              }}
            >
              {/* A key muda a cada passo na água: a animação recomeça. */}
              <div
                key={efeitoRobo ? `agua-${indiceAtual}` : 'robo'}
                className={`scr-game-robot-fx ${efeitoRobo}`}
                style={{ '--incl': INCLINACAO_AGUA[passoAtual?.dir] || '0deg' }}
              >
                <PixelRobot
                  direction={partida.dirVis}
                  humor={partida.humor}
                  andando={Boolean(partida.exec)}
                />
              </div>
            </div>

            {/* Respingos na casa de água em que o robô pisou. */}
            {casaAgua >= 0 && (
              <div
                key={`respingo-${indiceAtual}`}
                className="scr-game-splash"
                aria-hidden="true"
                style={{
                  left: `${(casaAgua % n) * (geo.cel + geo.gap)}%`,
                  top: `${Math.floor(casaAgua / n) * (geo.cel + geo.gap)}%`,
                  width: `${geo.cel}%`,
                  height: `${geo.cel}%`
                }}
              >
                <i /><i /><i /><i />
                <b />
              </div>
            )}

            {flutuantes.map(item => (
              <div
                key={item.id}
                className="scr-game-float"
                style={{
                  left: `${(item.cel % n) * (geo.cel + geo.gap)}%`,
                  top: `${Math.floor(item.cel / n) * (geo.cel + geo.gap)}%`,
                  width: `${geo.cel}%`,
                  height: `${geo.cel}%`
                }}
              >
                <span style={{ color: item.cor }}>{item.texto}</span>
              </div>
            ))}
          </div>

          <p className="scr-game-board-info" aria-live="polite">
            {!partida.sequencia.length
              ? 'Monte o caminho com as setas: a trilha aparece aqui.'
              : bloqueio >= 0
                ? `Atenção: o caminho bate num obstáculo no comando ${bloqueio + 1}.`
                : `Custo previsto: ${simulacao?.custo || 0} de ${mapa.limite} passos`}
          </p>
        </section>

        {/* DIREITA: Missão -> Terrenos (compacto) -> Seu caminho -> Controles */}
        <aside className="scr-game-sidebar">
          <section className="scr-game-panel scr-game-mission">
            <div className="scr-game-mission-meta">
              <span style={{ background: assunto?.cor || NAVY }}>
                {assunto?.nome || 'Matemática'}
              </span>

              <small>Tentativas: {partida.tentativasMissao}</small>

              {!partida.dicaMostrada &&
                partida.errosSeguidos >= partida.dicaAposErros &&
                !partida.ocupado && (
                  <button
                    className="scr-button highlight scr-game-hint-btn"
                    type="button"
                    onClick={partida.mostrarDica}
                  >
                    Ver dica (H)
                  </button>
                )}
            </div>

            <h1>{partida.missao?.texto}</h1>

            {partida.dicaMostrada && (
              <p className="scr-game-hint">
                Dica: {partida.missao?.dica}
              </p>
            )}
          </section>

          <section className="scr-game-panel scr-game-legend-card" aria-label="Terrenos">
            <div className="scr-game-legend-header">
              <h2>Terrenos</h2>
              <span>Obstáculo (tijolos): bloqueado</span>
            </div>

            <div className="scr-game-legend-grid-compact">
              {TERRENOS.map(terreno => (
                <div className="scr-game-legend-item" key={terreno.tipo}>
                  <span className={`scr-game-legend-swatch terrain-${terreno.tipo}`} />
                  <div className="scr-game-legend-text">
                    <strong>{terreno.nome}</strong>
                    <small>{terreno.regra}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="scr-game-panel scr-game-commands">
            <div className="scr-game-panel-heading">
              <h2>Seu caminho</h2>

              <span>
                Comandos {partida.sequencia.length}/{MAX_CMD}
                {'  ·  '}
                Passos {custo}/{mapa.limite}
              </span>
            </div>

            {partida.sequencia.length === 0 ? (
              <p className="scr-game-empty-commands">
                Use as setas para montar o caminho.
              </p>
            ) : (
              <div
                className="scr-game-command-list"
                role="list"
                aria-label="Comandos do caminho"
              >
                {partida.sequencia.map((direcao, i) => (
                  <span
                    key={`${direcao}-${i}`}
                    role="listitem"
                    aria-label={`${i + 1}: ${direcao}`}
                    className={`${
                      i === indiceAtual ? 'current' : ''
                    } ${
                      partida.exec && i < indiceAtual ? 'executed' : ''
                    }`}
                  >
                    <span aria-hidden="true">{DIRECOES[direcao]}</span>

                    {passos[i]?.ev && (
                      <i aria-hidden="true" style={{ background: corChip(passos[i].ev) }} />
                    )}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="scr-game-panel scr-game-controls">
            <div className="scr-game-direction-pad">
              <button
                type="button"
                aria-label="Mover para cima"
                disabled={comandosBloqueados}
                onClick={() => partida.adicionarMovimento('cima')}
              >
                ↑
              </button>

              <button
                type="button"
                aria-label="Mover para esquerda"
                disabled={comandosBloqueados}
                onClick={() => partida.adicionarMovimento('esquerda')}
              >
                ←
              </button>

              <button
                type="button"
                aria-label="Mover para baixo"
                disabled={comandosBloqueados}
                onClick={() => partida.adicionarMovimento('baixo')}
              >
                ↓
              </button>

              <button
                type="button"
                aria-label="Mover para direita"
                disabled={comandosBloqueados}
                onClick={() => partida.adicionarMovimento('direita')}
              >
                →
              </button>
            </div>

            <div className="scr-game-action-buttons">
              <button
                className="scr-button highlight"
                type="button"
                disabled={comandosBloqueados || !partida.sequencia.length}
                onClick={partida.executar}
              >
                Executar (Enter)
              </button>

              <button
                className="scr-button secondary"
                type="button"
                disabled={comandosBloqueados || !partida.sequencia.length}
                onClick={partida.apagarComando}
              >
                Desfazer <span aria-hidden="true">(⌫)</span>
              </button>

              <button
                className="scr-button secondary"
                type="button"
                disabled={comandosBloqueados || !partida.sequencia.length}
                onClick={partida.limparComandos}
              >
                Limpar (Del)
              </button>
            </div>
          </section>
        </aside>
      </div>

      {partida.toast && (
        <div className="scr-game-toast" role="status">
          {partida.toast}
        </div>
      )}

      {modal && (
        <Dialogo
          key={modal.tipo}
          ref={modalRef}
          rotuloId="scr-game-modal-title"
          onCancelar={cancelarModal}
          fecharAoClicarFora={modal.tipo !== 'sucesso'}
        >
          <PixelRobot
            direction="baixo"
            humor={modalHumor}
            andando={false}
            className="scr-game-modal-robot"
          />

          <h2 id="scr-game-modal-title">{modalTitulo}</h2>

          <p>{modalTexto}</p>

          {modal.tipo === 'sucesso' && (
            <div className="scr-game-modal-result">
              <Estrelas
                ganhas={modal.estrelas || 0}
                total={3}
                inicio={220}
                intervalo={170}
                className="scr-game-modal-stars"
              />
              <span className="scr-game-modal-cost">{modal.custo} passos</span>
            </div>
          )}

          <div className="scr-game-modal-actions">
            {modal.tipo === 'sucesso' && (
              <button
                className="scr-button secondary"
                type="button"
                onClick={partida.repetirMissao}
              >
                Tentar de novo
              </button>
            )}

            {modal.tipo === 'sair' && (
              <button
                className="scr-button secondary"
                type="button"
                onClick={fecharModal}
              >
                Continuar jogando
              </button>
            )}

            <button
              className="scr-button"
              type="button"
              data-autofocus
              onClick={acaoModal}
            >
              {modalBotao}
            </button>
          </div>
        </Dialogo>
      )}

      {tutorialAberto && !modal && (
        <Dialogo
          ref={tutorialModalRef}
          rotuloId="scr-tutorial-title"
          className="scr-game-tutorial-modal"
          onCancelar={() => setTutorialAberto(false)}
        >
          <PixelRobot
            direction="direita"
            humor="feliz"
            andando={true}
            className="scr-game-modal-robot"
          />

          <h2 id="scr-tutorial-title">Como jogar no mapa</h2>

          <ol className="scr-tutorial-steps">
            <li>
              <strong>Leia a missão:</strong> descubra qual número ou resultado você precisa alcançar no tabuleiro.
            </li>
            <li>
              <strong>Monte a sequência:</strong> use as <strong>setas (ou WASD)</strong> para enfileirar os passos do robô.
            </li>
            <li>
              <strong>Observe os terrenos:</strong> cada cor muda o movimento do robô (escorrega, dá choque ou teleporta).
            </li>
            <li>
              <strong>Execute:</strong> aperte <strong>Enter</strong> (ou clique em <em>Executar</em>) para fazer o robô andar!
            </li>
          </ol>

          <div className="scr-game-modal-actions">
            <button
              className="scr-button"
              type="button"
              data-autofocus
              onClick={() => setTutorialAberto(false)}
            >
              Entendi, vamos jogar!
            </button>
          </div>
        </Dialogo>
      )}
    </main>
  );
}