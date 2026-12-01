import { useEffect, useState } from 'react';

import PixelRobot from './PixelRobot.jsx';
import Estrelas from './Estrelas.jsx';
import { CORES } from '../game/constants.js';

/*
 * Mini partida que se joga sozinha na tela inicial.
 * Usa as mesmas casas, robô, trilha e comandos da tela do jogo,
 * para a capa mostrar exatamente o que a pessoa vai encontrar.
 */

const N = 5;
const GAP = 2;
const CEL = (100 - GAP * (N - 1)) / N;

// n normal · o obstáculo · v vermelho · a azul · y amarelo · g verde
const TERRENO = [
  'n', 'n', 'v', 'n', 'g',
  'n', 'o', 'o', 'n', 'a',
  'a', 'n', 'n', 'n', 'n',
  'n', 'n', 'o', 'y', 'o',
  'n', 'n', 'g', 'n', 'n'
];

const ROTULOS = [
  7, 10, 4, 24, 13,
  2, null, null, 21, 5,
  8, 12, 15, 18, 11,
  14, 9, null, 16, null,
  3, 6, 19, 20, 22
];

const INICIO = 20;
const MISSAO = 'Leve o personagem até o resultado de 3 × 6.';

// Caminho até o 18: → ↑ ↑ → →
const COMANDOS = ['direita', 'cima', 'cima', 'direita', 'direita'];
const ROTA = [20, 21, 16, 11, 12, 13];

const GLIFO = { cima: '↑', baixo: '↓', esquerda: '←', direita: '→' };

// Ritmo (ms)
const T_COMANDO = 280;
const T_ANTES_DE_ANDAR = 420;
const T_PASSO = 470;
const T_COMEMORAR = 2200;
const T_RECOMECAR = 500;

const centro = indice => ({
  x: (indice % N) * (CEL + GAP) + CEL / 2,
  y: Math.floor(indice / N) * (CEL + GAP) + CEL / 2
});

function reduzirMovimento() {
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Estado final (usado também com movimento reduzido).
const FINAL = { comandos: COMANDOS.length, passo: ROTA.length - 1, fase: 'acerto' };
const ZERO = { comandos: 0, passo: 0, fase: 'montando' };

/** Roteiro: monta os comandos → anda → comemora → recomeça. */
function useRoteiro() {
  const [estado, setEstado] = useState(() => (reduzirMovimento() ? FINAL : ZERO));

  useEffect(() => {
    if (reduzirMovimento()) return undefined;

    const timers = [];
    let relogio = 0;
    const em = (ms, novo) => {
      relogio += ms;
      timers.push(setTimeout(() => setEstado(novo), relogio));
    };

    function ciclo() {
      timers.length = 0; // os da volta anterior já rodaram
      relogio = 0;
      for (let c = 1; c <= COMANDOS.length; c++) {
        em(T_COMANDO, { comandos: c, passo: 0, fase: 'montando' });
      }

      relogio += T_ANTES_DE_ANDAR;

      for (let p = 1; p < ROTA.length; p++) {
        em(p === 1 ? 0 : T_PASSO, { comandos: COMANDOS.length, passo: p, fase: 'andando' });
      }

      em(T_PASSO, FINAL);
      em(T_COMEMORAR, { ...ZERO, fase: 'voltando' });

      relogio += T_RECOMECAR;
      timers.push(setTimeout(ciclo, relogio));
    }

    ciclo();
    return () => timers.forEach(clearTimeout);
  }, []);

  return estado;
}

export default function TabuleiroDemo() {
  const { comandos, passo, fase } = useRoteiro();

  const posicao = ROTA[passo];
  const andando = fase === 'andando';
  const acertou = fase === 'acerto';
  const direcao = passo > 0 ? COMANDOS[passo - 1] : 'baixo';

  return (
    // Ilustração: leitores de tela pulam (o texto da capa já explica o jogo).
    <div className="scr-preview-card" aria-hidden="true">
      <p className="scr-preview-mission">
        <span>Missão</span>
        {MISSAO}
      </p>

      <div className="scr-preview-board" style={{ '--cel': `${CEL}cqw` }}>
        {TERRENO.map((tipo, indice) => {
          const visitada = indice !== INICIO && ROTA.slice(1, passo + 1).includes(indice);
          const alvo = acertou && indice === ROTA[ROTA.length - 1];

          return (
            <div
              key={indice}
              className={`scr-game-cell terrain-${tipo} ${visitada ? 'visited' : ''} ${
                alvo ? 'scr-preview-alvo' : ''
              }`}
            >
              {ROTULOS[indice] !== null && (
                <span style={{ '--fit': 1 }}>{ROTULOS[indice]}</span>
              )}
              {indice === INICIO && <small>INÍCIO</small>}
            </div>
          );
        })}

        {passo > 0 && (
          <svg className="scr-game-path" viewBox="0 0 100 100">
            {ROTA.slice(1, passo + 1).map((destinoIndice, i) => {
              const origem = centro(ROTA[i]);
              const destino = centro(destinoIndice);

              return (
                <g key={i}>
                  <line
                    x1={origem.x}
                    y1={origem.y}
                    x2={destino.x}
                    y2={destino.y}
                    stroke={CORES.navy}
                    strokeWidth={CEL * 0.06}
                    strokeLinecap="round"
                    opacity=".6"
                  />
                  <circle
                    cx={destino.x - CEL * 0.3}
                    cy={destino.y - CEL * 0.3}
                    r={CEL * 0.12}
                    fill={CORES.navy}
                  />
                  <text
                    x={destino.x - CEL * 0.3}
                    y={destino.y - CEL * 0.3}
                    fontSize={CEL * 0.15}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        <div
          className={`scr-game-robot-position ${fase === 'voltando' ? 'instant' : ''}`}
          style={{
            left: `${(posicao % N) * (CEL + GAP)}%`,
            top: `${Math.floor(posicao / N) * (CEL + GAP)}%`,
            width: `${CEL}%`,
            height: `${CEL}%`,
            transitionDuration: `${T_PASSO * 0.6}ms`
          }}
        >
          <PixelRobot
            direction={acertou ? 'baixo' : direcao}
            humor={acertou ? 'feliz' : undefined}
            andando={andando}
            className={acertou ? 'scr-preview-pulo' : ''}
          />
        </div>

        {acertou && (
          <div className="scr-preview-acerto">
            <Estrelas ganhas={3} total={3} inicio={120} intervalo={130} />
          </div>
        )}
      </div>

      <div className="scr-preview-commands">
        {COMANDOS.map((comando, i) => {
          const atual = andando && i === passo - 1;
          const feito = (andando && i < passo - 1) || acertou;

          return (
            <span
              key={i}
              className={`${i < comandos ? 'is-on' : ''} ${atual ? 'current' : ''} ${
                feito ? 'executed' : ''
              }`}
            >
              {i < comandos ? GLIFO[comando] : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
}
