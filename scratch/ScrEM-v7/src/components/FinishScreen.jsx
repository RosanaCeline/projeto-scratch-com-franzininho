import { useEffect, useRef } from 'react';

export default function FinishScreen({
  tela,
  resultado,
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

  useEffect(() => {
    if (tela !== 'fim' || !resultado) return;

    function handleKeyDown(event) {
      const key = event.key.toLowerCase();

      if (key === 'escape') {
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
    ? '★★★ Caminho perfeito! Você achou os melhores caminhos.'
    : 'Ótimo trabalho! Tente os caminhos mais curtos para ganhar mais estrelas.';

  const rotuloProximo = resultado.proximo?.nome ||
    (resultado.todosConcluidos ? 'Tudo concluído!' : 'Sem pendências');

  return (
    <main className="scr-finish-screen" aria-label="Resultado da missão">
      <section className="scr-finish-content">
        <h1>Mapa concluído!</h1>

        <p className="scr-finish-map-name">
          {resultado.mapa.nome}
        </p>

        <div className="scr-finish-stats">
          <article className="scr-finish-stat">
            <span>Estrelas conquistadas</span>
            <strong>
              ★ {resultado.estrelas} / {resultado.maxEstrelas}
            </strong>
            <small>
              {resultado.perfeito ? 'Pontuação máxima!' : 'Refaça para buscar 3★ por missão'}
            </small>
          </article>

          <article className="scr-finish-stat">
            <span>Execuções usadas</span>
            <strong>{resultado.tentativas}</strong>
            <small>
              Para concluir {resultado.totalMissoes ?? resultado.mapa?.concluir ?? resultado.mapa?.missoes?.length ?? 3} missões
            </small>
          </article>

          <article className="scr-finish-stat">
            <span>Acertos seguidos</span>
            <strong>{resultado.maiorSequencia}</strong>
            <small>
              Missões vencidas sem errar
            </small>
          </article>
        </div>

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