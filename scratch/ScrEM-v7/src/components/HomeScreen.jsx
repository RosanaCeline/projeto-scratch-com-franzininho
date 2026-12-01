import { useEffect, useRef } from 'react';

import TabuleiroDemo from './TabuleiroDemo.jsx';

export default function HomeScreen({
  active,
  tela,
  progresso,
  som,
  telaCheiaAtiva = false,
  onIrPara,
  onAlternarSom,
  onTelaCheia
}) {
  const soundButtonRef = useRef(null);
  const fullscreenButtonRef = useRef(null);
  const startButtonRef = useRef(null);
  const howButtonRef = useRef(null);

  useEffect(() => {
    if (!active || tela !== 'inicio') return;

    const frame = requestAnimationFrame(() => {
      startButtonRef.current?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [active, tela]);

  useEffect(() => {
    if (!active || tela !== 'inicio') return;

    function handleKeyDown(event) {
      const key = event.key.toLowerCase();
      const current = document.activeElement;

      if (key === 'm') {
        event.preventDefault();
        event.stopPropagation();
        onAlternarSom();
        return;
      }

      if (key === 'f') {
        event.preventDefault();
        event.stopPropagation();
        onTelaCheia();
        return;
      }

      const navKeys = ['arrowright', 'arrowleft', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
      if (!navKeys.includes(key)) return;

      event.preventDefault();
      event.stopPropagation();

      if (key === 'arrowright' || key === 'd') {
        if (current === startButtonRef.current) howButtonRef.current?.focus();
        else if (current === soundButtonRef.current) fullscreenButtonRef.current?.focus();
        else startButtonRef.current?.focus();
      } else if (key === 'arrowleft' || key === 'a') {
        if (current === howButtonRef.current) startButtonRef.current?.focus();
        else if (current === fullscreenButtonRef.current) soundButtonRef.current?.focus();
        else startButtonRef.current?.focus();
      } else if (key === 'arrowup' || key === 'w') {
        if (current === startButtonRef.current || current === howButtonRef.current) {
          soundButtonRef.current?.focus();
        }
      } else if (key === 'arrowdown' || key === 's') {
        if (current === soundButtonRef.current || current === fullscreenButtonRef.current) {
          startButtonRef.current?.focus();
        } else if (!current || current === document.body) {
          startButtonRef.current?.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [active, tela, onAlternarSom, onTelaCheia]);

  if (!active || tela !== 'inicio') return null;

  return (
    <main className="scr-menu scr-react-menu scr-screen-enter" aria-labelledby="scr-home-title">
      <section className="scr-page scr-home">
        <div className="scr-top-actions">
          <button
            ref={soundButtonRef}
            className="scr-button ghost"
            type="button"
            onClick={onAlternarSom}
          >
            Som: {som ? 'ligado' : 'desligado'}
          </button>

          <button
            ref={fullscreenButtonRef}
            className="scr-button ghost"
            type="button"
            aria-pressed={telaCheiaAtiva}
            onClick={onTelaCheia}
          >
            {telaCheiaAtiva ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
        </div>

        <div className="scr-home-copy">
          <span className="scr-kicker">Pensamento computacional</span>

          <h1 id="scr-home-title">ScrEM</h1>

          <p className="scr-lead">
            Programe o caminho do personagem, escolha as cores certas e resolva as missões de matemática.
          </p>

          <p className="scr-progress">
            Mapas concluídos:{' '}
            <strong>
              {progresso.mapasConcluidos} de {progresso.totalMapas}
            </strong>
            <span aria-hidden="true">·</span>
            Estrelas:{' '}
            <strong>
              {progresso.estrelas} de {progresso.maxEstrelas}
            </strong>
          </p>

          <div className="scr-actions">
            <button
              ref={startButtonRef}
              className="scr-button"
              type="button"
              onClick={() => onIrPara('assuntos')}
            >
              Começar
            </button>

            <button
              ref={howButtonRef}
              className="scr-button secondary"
              type="button"
              onClick={() => onIrPara('como')}
            >
              Como jogar
            </button>
          </div>

          <p className="scr-shortcuts">
            Setas ou WASD: montar · Enter ou Espaço: executar · Backspace: desfazer · F: tela cheia · M: som
          </p>
        </div>

        <div className="scr-home-art">
          <TabuleiroDemo />
        </div>
      </section>
    </main>
  );
}