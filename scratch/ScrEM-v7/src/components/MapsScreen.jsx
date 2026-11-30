import { useEffect, useRef, useState } from 'react';

const LEVEL_LABELS = {
  1: 'Fácil',
  2: 'Médio',
  3: 'Difícil'
};

export default function MapsScreen({
  tela,
  assunto,
  mapas = [],
  onIniciarMapa,
  onVoltar
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [focusZone, setFocusZone] = useState('carousel');
  const cardRefs = useRef([]);
  const backButtonRef = useRef(null);
  const playButtonRef = useRef(null);
  const carouselRef = useRef(null);

  useEffect(() => {
    if (tela === 'mapas') {
      setSelectedIndex(0);
      setFocusZone(mapas.length > 0 ? 'carousel' : 'footer');
    }
  }, [tela, mapas.length]);

  useEffect(() => {
    if (selectedIndex >= mapas.length) {
      setSelectedIndex(Math.max(0, mapas.length - 1));
    }
  }, [mapas.length, selectedIndex]);

  useEffect(() => {
    if (tela !== 'mapas') return;

    if (mapas.length === 0) {
      backButtonRef.current?.focus({ preventScroll: true });
      return;
    }

    if (focusZone !== 'carousel') return;

    const currentCard = cardRefs.current[selectedIndex];
    const carousel = carouselRef.current;

    if (currentCard) {
      currentCard.focus({ preventScroll: true });

      if (carousel && carousel.scrollWidth > carousel.clientWidth) {
        currentCard.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }
  }, [tela, selectedIndex, mapas.length, focusZone]);

  useEffect(() => {
    if (tela !== 'mapas') return;

    function handleKeyDown(event) {
      const key = event.key.toLowerCase();
      const handledKeys = [
        'arrowright', 'arrowleft', 'arrowdown', 'arrowup',
        'w', 'a', 's', 'd', 'enter', ' ', 'escape'
      ];

      if (!handledKeys.includes(key)) return;

      event.preventDefault();
      event.stopPropagation();

      if (key === 'arrowright' || key === 'd') {
        if (focusZone === 'footer') {
          playButtonRef.current?.focus();
        } else if (mapas.length > 0) {
          setSelectedIndex((prev) => (prev + 1) % mapas.length);
        }
      } else if (key === 'arrowleft' || key === 'a') {
        if (focusZone === 'footer') {
          backButtonRef.current?.focus();
        } else if (mapas.length > 0) {
          setSelectedIndex((prev) => (prev - 1 + mapas.length) % mapas.length);
        }
      } else if (key === 'arrowdown' || key === 's') {
        if (focusZone === 'carousel') {
          setFocusZone('footer');
          backButtonRef.current?.focus();
        }
      } else if (key === 'arrowup' || key === 'w') {
        if (focusZone === 'footer' && mapas.length > 0) {
          setFocusZone('carousel');
        }
      } else if (key === 'enter' || key === ' ') {
        if (focusZone === 'footer') {
          if (document.activeElement === backButtonRef.current || mapas.length === 0) {
            onVoltar();
          } else if (mapas[selectedIndex]) {
            onIniciarMapa(mapas[selectedIndex].id);
          }
        } else if (mapas[selectedIndex]) {
          onIniciarMapa(mapas[selectedIndex].id);
        }
      } else if (key === 'escape') {
        onVoltar();
      }
    }

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [tela, mapas, selectedIndex, focusZone, onIniciarMapa, onVoltar]);

  if (tela !== 'mapas') return null;

  return (
    <main className="scr-menu scr-react-menu" aria-label="Seleção de mapas">
      <section className="scr-page">
        <header
          className="scr-page-heading scr-map-heading"
          style={{ '--subject-color': assunto?.cor ?? '#0d0d6b' }}
        >
          <h1>{assunto?.nome ?? 'Mapas'}</h1>
          <p>
            {assunto?.mapasDescricao}
            {mapas.length > 0 && (
              <span className="scr-subject-counter">
                {' '}Mapa {selectedIndex + 1} de {mapas.length}
              </span>
            )}
          </p>
        </header>

        {mapas.length > 0 ? (
          <div
            ref={carouselRef}
            className="scr-map-carousel"
            role="listbox"
            aria-label="Lista de mapas"
          >
            {mapas.map((mapa, index) => {
              const isSelected = index === selectedIndex;
              const levelText = LEVEL_LABELS[mapa.nivel] ?? `Nível ${mapa.nivel}`;

              return (
                <button
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className={`scr-card scr-map-card ${
                    isSelected && focusZone === 'carousel' ? 'is-selected' : ''
                  }`}
                  key={mapa.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  style={{ '--subject-color': assunto?.cor ?? '#0d0d6b' }}
                  onFocus={() => {
                    setFocusZone('carousel');
                    setSelectedIndex(index);
                  }}
                  onClick={() => {
                    setSelectedIndex(index);
                    onIniciarMapa(mapa.id);
                  }}
                  aria-label={`${mapa.nome}, dificuldade ${levelText}${mapa.concluido ? ', concluído' : ''}`}
                >
                  <span className="scr-map-badges">
                    <span
                      className="scr-level"
                      style={{ '--level-color': mapa.corNivel }}
                    >
                      {levelText}
                    </span>

                    {!mapa.fixo && (
                      <span className="scr-random">Cores sorteadas</span>
                    )}

                    {mapa.concluido && (
                      <span className="scr-completed">✓ Concluído</span>
                    )}
                  </span>

                  <h2>{mapa.nome}</h2>
                  <p>{mapa.tema}</p>

                  <div className="scr-map-footer">
                    <span className="scr-map-meta">
                      Acerte {mapa.missoesNecessarias} de {mapa.totalMissoes} missões
                      {' · '}até {mapa.limite} passos
                    </span>

                    <strong className="scr-map-stars">
                      ★ {mapa.estrelas} de {mapa.maxEstrelas}
                    </strong>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="scr-empty">
            Em breve, mais mapas neste assunto.
          </p>
        )}

        <footer className="scr-page-actions">
          <button
            ref={backButtonRef}
            className="scr-button secondary"
            type="button"
            onFocus={() => setFocusZone('footer')}
            onClick={onVoltar}
          >
            Voltar
          </button>

          {mapas.length > 0 && (
            <button
              ref={playButtonRef}
              className="scr-button"
              type="button"
              onFocus={() => setFocusZone('footer')}
              onClick={() => onIniciarMapa(mapas[selectedIndex].id)}
            >
              Jogar: {mapas[selectedIndex]?.nome}
            </button>
          )}
        </footer>
      </section>
    </main>
  );
}
