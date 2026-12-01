import { useEffect, useMemo, useState, useCallback, useRef } from 'react';

import HomeScreen from './components/HomeScreen.jsx';
import HowToPlayScreen from './components/HowToPlayScreen.jsx';
import SubjectsScreen from './components/SubjectsScreen.jsx';
import MapsScreen from './components/MapsScreen.jsx';
import GameScreen from './components/GameScreen.jsx';
import FinishScreen from './components/FinishScreen.jsx';
import NotFoundScreen from './components/NotFoundScreen.jsx';

import { ASSUNTOS } from './data/subjects.js';
import { MAPAS } from './data/maps.js';
import { CONFIG } from './data/config.js';

import useNavigation from './hooks/useNavigation.js';
import useProgress from './hooks/useProgress.js';
import useGame from './hooks/useGame.js';
import useNavigationArduino from './hooks/useNavigationArduino.js';

import { progressoDe, estrelasMapa } from './game/mapUtils.js';
import { somJogo } from './services/sound.js';

// Cores dos selos de dificuldade (texto branco com contraste ≥ 4.5:1).
const CORES_NIVEL = {
  1: '#17784a',
  2: '#8a5a00',
  3: '#b8283f'
};

const TITULOS = {
  inicio: 'Início',
  como: 'Como jogar',
  assuntos: 'Escolha um assunto',
  mapas: 'Escolha um mapa',
  jogo: 'Jogando',
  fim: 'Mapa concluído'
};

// Qualquer endereço fora da raiz do app é uma página que não existe.
function enderecoInexistente() {
  const base = import.meta.env.BASE_URL;
  const caminho = window.location.pathname;
  return caminho !== base && caminho !== `${base}index.html`;
}

export default function App() {
  const [naoEncontrada, setNaoEncontrada] = useState(enderecoInexistente);
  // Navegação
  const {
    tela,
    irPara,
    voltar
  } = useNavigation();

  const raizRef = useRef(null);
  useNavigationArduino(raizRef, tela !== 'jogo', tela);

  const [assuntoSelecionado, setAssuntoSelecionado] = useState(0);
  const [ultimoMapaId, setUltimoMapaId] = useState(null);
  const [telaCheiaAtiva, setTelaCheiaAtiva] = useState(false);

  // Acompanha a tela cheia (também quando o usuário sai com Esc/F11).
  useEffect(() => {
    const atualizar = () => setTelaCheiaAtiva(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', atualizar);
    return () => document.removeEventListener('fullscreenchange', atualizar);
  }, []);

  // Progresso e som
  const {
    progresso,
    som,
    resumo,
    alternarSom,
    salvarEstrelas,
    atualizarMapa
  } = useProgress();

  // Controla a música tema de fundo conforme o estado "som"
  useEffect(() => {
    if (!som) {
      somJogo.pararMusica();
      return;
    }

    somJogo.iniciarMusica(true);

    const desbloquear = () => somJogo.iniciarMusica(true);
    window.addEventListener('pointerdown', desbloquear);
    window.addEventListener('keydown', desbloquear);

    return () => {
      window.removeEventListener('pointerdown', desbloquear);
      window.removeEventListener('keydown', desbloquear);
      somJogo.pararMusica();
    };
  }, [som]);

  // Lógica da partida
  const game = useGame({
    progresso,
    som,
    salvarEstrelas,
    atualizarMapa,
    irPara
  });

  // Título da aba e aviso para leitores de tela a cada troca de tela.
  const tituloTela = naoEncontrada
    ? 'Página não encontrada'
    : tela === 'mapas' && ASSUNTOS[assuntoSelecionado]
    ? `${ASSUNTOS[assuntoSelecionado].nome}: escolha um mapa`
    : TITULOS[tela] ?? '';

  useEffect(() => {
    document.title = tituloTela ? `${tituloTela} · ScrEM` : 'ScrEM';
  }, [tituloTela]);

  // Assunto atualmente selecionado
  const assuntoAtual = ASSUNTOS[assuntoSelecionado];

  // Estatísticas dos assuntos
  const assuntos = useMemo(() => {
    return ASSUNTOS.map(assunto => {
      const mapasDoAssunto = MAPAS.filter(
        mapa => mapa.assunto === assunto.id
      );

      const mapasConcluidos = mapasDoAssunto.filter(
        mapa => progresso[mapa.id]?.concluido
      ).length;

      const estrelas = mapasDoAssunto.reduce(
        (total, mapa) => total + estrelasMapa(mapa, progresso),
        0
      );

      const maxEstrelas = mapasDoAssunto.reduce(
        (total, mapa) => total + mapa.missoes.length * 3,
        0
      );

      return {
        ...assunto,
        mapasConcluidos,
        totalMapas: mapasDoAssunto.length,
        estrelas,
        maxEstrelas,
        percentual: mapasDoAssunto.length
          ? (mapasConcluidos / mapasDoAssunto.length) * 100
          : 0
      };
    });
  }, [progresso]);

  // Mapas do assunto selecionado
  const mapas = useMemo(() => {
    return MAPAS
      .filter(mapa => mapa.assunto === assuntoAtual?.id)
      .map(mapa => {
        const dados = progressoDe(mapa, progresso);

        return {
          ...mapa,
          corNivel: CORES_NIVEL[mapa.nivel] || '#55597f',
          concluido: dados.concluido,
          estrelas: estrelasMapa(mapa, progresso),
          maxEstrelas: mapa.missoes.length * 3,
          totalMissoes: mapa.missoes.length,
          missoesNecessarias: mapa.concluir || mapa.missoes.length
        };
      });
  }, [assuntoAtual, progresso]);

  // Seleciona um assunto e abre seus mapas.
  const selecionarAssunto = useCallback(indice => {
    setAssuntoSelecionado(indice);
    irPara('mapas');
  }, [irPara]);

  // Inicia um mapa lembrando de onde ele veio (para voltar ao mesmo cartão).
  const iniciarMapa = useCallback(mapaId => {
    const mapa = MAPAS.find(item => item.id === mapaId);
    const indiceAssunto = ASSUNTOS.findIndex(
      assunto => assunto.id === mapa?.assunto
    );

    if (indiceAssunto >= 0) setAssuntoSelecionado(indiceAssunto);
    setUltimoMapaId(mapaId);
    game.iniciarMapa(mapaId);
  }, [game.iniciarMapa]);

  // Abre a tela de tela cheia.
  const telaCheia = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  // Inicia o próximo mapa disponível.
  const iniciarProximoMapa = useCallback(() => {
    if (!game.resultado?.proximo) return;

    iniciarMapa(game.resultado.proximo.id);
  }, [game.resultado, iniciarMapa]);

  const sairDaPaginaInexistente = useCallback(() => {
    window.history.replaceState(null, '', import.meta.env.BASE_URL);
    setNaoEncontrada(false);
    irPara('inicio');
  }, [irPara]);

  if (naoEncontrada) {
    return <NotFoundScreen onVoltar={sairDaPaginaInexistente} />;
  }

  return (
    <div ref={raizRef} style={{ display: 'contents' }}>
      {/* Anuncia a tela atual para leitores de tela. */}
      <p className="scr-visually-hidden" aria-live="polite" aria-atomic="true">
        {tituloTela}
      </p>

      <HomeScreen
        active={tela === 'inicio'}
        tela={tela}
        progresso={resumo}
        som={som}
        telaCheiaAtiva={telaCheiaAtiva}
        onIrPara={irPara}
        onAlternarSom={alternarSom}
        onTelaCheia={telaCheia}
      />

      <HowToPlayScreen
        tela={tela}
        custoChoque={CONFIG.custoChoque}
        onVoltar={() => voltar()}
        onComecar={() => irPara('assuntos')}
      />

      <SubjectsScreen
        tela={tela}
        assuntos={assuntos}
        indiceInicial={assuntoSelecionado}
        onSelecionarAssunto={selecionarAssunto}
        onVoltar={() => voltar()}
      />

      <MapsScreen
        tela={tela}
        assunto={assuntoAtual}
        mapas={mapas}
        mapaInicialId={ultimoMapaId}
        onIniciarMapa={iniciarMapa}
        onVoltar={() => voltar()}
      />

      <GameScreen
        tela={tela}
        game={game}
        som={som}
        telaCheiaAtiva={telaCheiaAtiva}
        onAlternarSom={alternarSom}
        onTelaCheia={telaCheia}
      />

      <FinishScreen
        tela={tela}
        resultado={game.resultado}
        som={som}
        onJogarNovamente={game.jogarNovamente}
        onProximo={iniciarProximoMapa}
        onEscolherMapa={() => irPara('mapas')}
        onInicio={game.sair}
      />
    </div>
  );
}
