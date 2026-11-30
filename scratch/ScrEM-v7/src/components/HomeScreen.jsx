import { useEffect, useMemo, useRef } from 'react';

const ROBOT = [
  '....rr....', '....oo....', '..oooooo..', '.oyyyyyyo.', '.owwwwwwo.',
  '.owewwewo.', '.ocwoowco.', '..oooooo..', '..oyyyyo..', '..oyssyo..', '..og..go..'
];

const ROBOT_COLORS = {
  o: '#0d0d6b', y: '#ffd23f', w: '#e8f6ff', e: '#0d0d6b',
  c: '#ff6fa0', r: '#e5484d', s: '#e0a800', g: '#6b6f9c'
};

function PreviewBoard() {
  const obstacles = new Set([6, 7, 12, 17, 18]);
  const terrain = { 3: 'vermelho', 11: 'azul', 14: 'amarelo', 4: 'verde', 24: 'verde' };

  const randomNumbers = useMemo(() => {
    return Array.from({ length: 25 }, () => Math.floor(Math.random() * 20) + 1);
  }, []);

  return (
    <div className="scr-preview-card" aria-label="Prévia do tabuleiro">
      <div className="scr-preview-grid">
        {Array.from({ length: 25 }, (_, index) => {
          const type = obstacles.has(index)
            ? 'obstaculo'
            : terrain[index] || 'normal';

          return (
            <span className={`scr-preview-cell ${type}`} key={index}>
              {!obstacles.has(index) ? randomNumbers[index] : ''}
            </span>
          );
        })}
      </div>

      <div className="scr-preview-robot" aria-hidden="true">
        <span>
          {ROBOT.flatMap((line, row) =>
            [...line].map((pixel, column) => (
              <i
                key={`${row}-${column}`}
                style={pixel === '.' ? undefined : { '--pixel': ROBOT_COLORS[pixel] }}
              />
            ))
          )}
        </span>
      </div>
    </div>
  );
}

export default function HomeScreen({
  active,
  tela,
  progresso,
  som,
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
    <main className="scr-menu scr-react-menu" aria-label="Menu inicial do ScrEM">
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
            onClick={onTelaCheia}
          >
            Tela cheia
          </button>
        </div>

        <div className="scr-home-copy">
          <span className="scr-kicker">Pensamento computacional</span>

          <h1>ScrEM</h1>

          <p className="scr-lead">
            Programe o caminho do personagem, escolha as cores certas e resolva as missões de matemática.
          </p>

          <p className="scr-progress" aria-live="polite">
            Mapas concluídos:{' '}
            <strong>
              {progresso.mapasConcluidos} de {progresso.totalMapas}
            </strong>
            <span>·</span>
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
            Setas ou WASD: montar · Enter: executar · Backspace: desfazer · H: dica · F: tela cheia · M: som
          </p>
        </div>

        <div className="scr-home-art">
          <PreviewBoard />
        </div>
      </section>
    </main>
  );
}