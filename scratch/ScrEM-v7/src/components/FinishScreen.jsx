import { useEffect, useRef, useState } from 'react';

import Estrelas from './Estrelas.jsx';
import { somJogo } from '../services/sound.js';

// Ritmo das estrelas enchendo: rápido, uma depois da outra.
const INICIO_ESTRELAS = 350;
const INTERVALO_ESTRELAS = 110;
// A estrela "pula" ~260 ms depois de começar a encher: é aí que conta.
const AJUSTE_PULO = 260;

function reduzirMovimento() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Conta de 0 até `alvo`, um a um, no mesmo ritmo das estrelas.
 * Com movimento reduzido, mostra o valor final direto.
 */
function useContagemEstrelas(alvo, chave) {
  const [valor, setValor] = useState(0);

  useEffect(() => {
    if (!chave) return undefined;

    if (reduzirMovimento() || alvo <= 0) {
      setValor(alvo);
      return undefined;
    }

    setValor(0);
    const timers = Array.from({ length: alvo }, (_, i) =>
      setTimeout(
        () => setValor(i + 1),
        INICIO_ESTRELAS + i * INTERVALO_ESTRELAS + AJUSTE_PULO
      )
    );

    return () => timers.forEach(clearTimeout);
  }, [alvo, chave]);

  return valor;
}

export default function FinishScreen({
  tela,
  resultado,
  som = false,
  onJogarNovamente,
  onProximo,
  onEscolherMapa,
  onInicio
}) {
  const buttonRefs = useRef([]);

  useEffect(() => {
    if (tela !== 'fim' || !resultado) return;

    const frame = requestAnimationFrame(() => {
      const initialIndex = resultado.proximo ? 1 : 0;
      buttonRefs.current[initialIndex]?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [tela, resultado]);

  const ativo = tela === 'fim' && Boolean(resultado);
  const estrelasContadas = useContagemEstrelas(
    resultado?.estrelas ?? 0,
    ativo ? resultado : null
  );

  // Um "plim" por estrela, subindo de tom. O ref evita tocar duas vezes
  // para o mesmo resultado (o StrictMode roda os efeitos em dobro).
  const somTocadoRef = useRef(null);
  useEffect(() => {
    if (!ativo || somTocadoRef.current === resultado) return;
    somTocadoRef.current = resultado;

    somJogo.estrelas(
      som,
      resultado.estrelas,
      reduzirMovimento() ? 0 : INTERVALO_ESTRELAS,
      reduzirMovimento() ? 0 : INICIO_ESTRELAS + AJUSTE_PULO
    );
  }, [ativo, resultado, som]);

  useEffect(() => {
    if (tela !== 'fim' || !resultado) return;

    function handleKeyDown(event) {
      const key = event.key.toLowerCase();

      if ((key === 'escape' || key === 'backspace') && !event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        onEscolherMapa();
        return;
      }

      const isNext = key === 'arrowright' || key === 'd' || key === 'arrowdown' || key === 's';
      const isPrev = key === 'arrowleft' || key === 'a' || key === 'arrowup' || key === 'w';

      if (!isNext && !isPrev) return;

      event.preventDefault();
      event.stopPropagation();

      const enabledButtons = buttonRefs.current.filter((btn) => btn && !btn.disabled);
      if (enabledButtons.length === 0) return;

      const currentIndex = enabledButtons.indexOf(document.activeElement);
      const step = isNext ? 1 : -1;
      const nextIndex =
        currentIndex === -1
          ? 0
          : (currentIndex + step + enabledButtons.length) % enabledButtons.length;

      enabledButtons[nextIndex].focus({ preventScroll: true });
    }

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [tela, resultado, onEscolherMapa]);

  if (tela !== 'fim' || !resultado) return null;

  const mensagem = resultado.perfeito
    ? 'Caminho perfeito! Você achou os melhores caminhos.'
    : 'Ótimo trabalho! Tente os caminhos mais curtos para ganhar mais estrelas.';

  // Estrelas de cada missão (resultados antigos podem não ter a lista).
  const porMissao = resultado.estrelasPorMissao ??
    Array.from({ length: Math.ceil(resultado.maxEstrelas / 3) }, (_, i) =>
      Math.max(0, Math.min(3, resultado.estrelas - i * 3))
    );

  const rotuloProximo = resultado.proximo?.nome ||
    (resultado.todosConcluidos ? 'Tudo concluído!' : 'Sem pendências');

  return (
    <main className="scr-finish-screen scr-screen-enter" aria-labelledby="scr-finish-title">
      <section className="scr-finish-content">
        <h1 id="scr-finish-title">Mapa concluído!</h1>

        <p className="scr-finish-map-name">
          {resultado.mapa.nome}
        </p>

        <section className="scr-finish-stars" aria-labelledby="scr-finish-stars-title">
          <h2 id="scr-finish-stars-title" className="scr-visually-hidden">
            Estrelas conquistadas
          </h2>

          <div className="scr-finish-total">
            <p>
              <span aria-hidden="true">
                <strong>{estrelasContadas}</strong> de {resultado.maxEstrelas} estrelas
              </span>
              <span className="scr-visually-hidden">
                Total: {resultado.estrelas} de {resultado.maxEstrelas} estrelas
              </span>
            </p>

            <div className="scr-finish-bar" aria-hidden="true">
              <span
                style={{
                  width: `${resultado.maxEstrelas
                    ? (estrelasContadas / resultado.maxEstrelas) * 100
                    : 0}%`
                }}
              />
            </div>
          </div>

          <ol className="scr-finish-missions">
            {porMissao.map((ganhas, indice) => {
              const inicio = INICIO_ESTRELAS +
                porMissao.slice(0, indice).reduce((soma, n) => soma + n, 0) * INTERVALO_ESTRELAS;

              return (
                <li className="scr-finish-mission" key={indice}>
                  <span aria-hidden="true">{indice + 1}</span>
                  <Estrelas
                    ganhas={ganhas}
                    total={3}
                    inicio={inicio}
                    intervalo={INTERVALO_ESTRELAS}
                    rotulo={`Missão ${indice + 1}: ${ganhas} de 3 estrelas`}
                  />
                </li>
              );
            })}
          </ol>
        </section>

        <ul className="scr-finish-stats">
          <li>
            <strong>{resultado.tentativas}</strong>
            {resultado.tentativas === 1 ? ' vez' : ' vezes'} que você apertou Executar
          </li>
          <li>
            <strong>{resultado.maiorSequencia}</strong>
            {resultado.maiorSequencia === 1 ? ' missão acertada' : ' missões acertadas'} em seguida, sem errar
          </li>
        </ul>

        <p className="scr-finish-message">{mensagem}</p>

        <div className="scr-finish-actions">
          <button
            ref={(el) => { buttonRefs.current[0] = el; }}
            className="scr-button"
            type="button"
            onClick={onJogarNovamente}
          >
            Jogar de novo
          </button>

          <button
            ref={(el) => { buttonRefs.current[1] = el; }}
            className="scr-button"
            type="button"
            disabled={!resultado.proximo}
            onClick={onProximo}
          >
            {resultado.proximo ? 'Próximo pendente' : rotuloProximo}
          </button>

          <button
            ref={(el) => { buttonRefs.current[2] = el; }}
            className="scr-button secondary"
            type="button"
            onClick={onEscolherMapa}
          >
            Escolher mapa
          </button>

          <button
            ref={(el) => { buttonRefs.current[3] = el; }}
            className="scr-button secondary"
            type="button"
            onClick={onInicio}
          >
            Tela inicial
          </button>
        </div>
      </section>
    </main>
  );
}