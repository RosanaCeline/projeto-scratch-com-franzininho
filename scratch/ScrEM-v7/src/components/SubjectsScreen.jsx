import { useEffect, useRef, useState } from 'react';

export default function SubjectsScreen({
  tela,
  assuntos = [],
  onSelecionarAssunto,
  onVoltar
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [focusZone, setFocusZone] = useState('carousel');
  const cardRefs = useRef([]);
  const backButtonRef = useRef(null);
  const playButtonRef = useRef(null);

  useEffect(() => {
    if (tela === 'assuntos') {
      setSelectedIndex(0);
      setFocusZone('carousel');
    }
  }, [tela]);

  useEffect(() => {
    if (selectedIndex >= assuntos.length) {
      setSelectedIndex(Math.max(0, assuntos.length - 1));
    }
  }, [assuntos.length, selectedIndex]);

  useEffect(() => {
    if (tela !== 'assuntos' || assuntos.length === 0 || focusZone !== 'carousel') return;

    const currentCard = cardRefs.current[selectedIndex];
    if (currentCard) {
      currentCard.focus({ preventScroll: true });
      currentCard.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [tela, selectedIndex, assuntos.length, focusZone]);

  useEffect(() => {
    if (tela !== 'assuntos') return;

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
        } else {
          setSelectedIndex((prev) =>
            assuntos.length > 0 ? (prev + 1) % assuntos.length : 0
          );
        }
      } else if (key === 'arrowleft' || key === 'a') {
        if (focusZone === 'footer') {
          backButtonRef.current?.focus();
        } else {
          setSelectedIndex((prev) =>
            assuntos.length > 0 ? (prev - 1 + assuntos.length) % assuntos.length : 0
          );
        }
      } else if (key === 'arrowdown' || key === 's') {
        if (focusZone === 'carousel') {
          setFocusZone('footer');
          backButtonRef.current?.focus();
        }
      } else if (key === 'arrowup' || key === 'w') {
        if (focusZone === 'footer') {
          setFocusZone('carousel');
        }
      } else if (key === 'enter' || key === ' ') {
        if (focusZone === 'footer') {
          if (document.activeElement === backButtonRef.current) {
            onVoltar();
          } else if (assuntos[selectedIndex]) {
            onSelecionarAssunto(selectedIndex);
          }
        } else if (assuntos[selectedIndex]) {
          onSelecionarAssunto(selectedIndex);
        }
      } else if (key === 'escape') {
        onVoltar();
      }
    }

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [tela, assuntos, selectedIndex, focusZone, onSelecionarAssunto, onVoltar]);

  if (tela !== 'assuntos') return null;

  return (
    <main className="scr-menu scr-react-menu" aria-label="Seleção de assuntos">
      <section className="scr-page">
        <header className="scr-page-heading">
          <h1>Escolha um assunto</h1>
          <p>
            Matemática · Ensino Médio
            {assuntos.length > 0 && (
              <span className="scr-subject-counter">
                {' '}· {selectedIndex + 1} de {assuntos.length}
              </span>
            )}
          </p>
        </header>

        <div
          className="scr-subject-carousel"
          role="listbox"
          aria-label="Lista de assuntos"
        >
          {assuntos.map((assunto, index) => {
            const isSelected = index === selectedIndex;

            return (
              <button
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className={`scr-card scr-subject-card ${
                  isSelected && focusZone === 'carousel' ? 'is-selected' : ''
                }`}
                key={assunto.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                style={{ '--subject-color': assunto.cor }}
                onFocus={() => {
                  setFocusZone('carousel');
                  setSelectedIndex(index);
                }}
                onClick={() => {
                  setSelectedIndex(index);
                  onSelecionarAssunto(index);
                }}
                aria-label={`${assunto.nome}: ${assunto.mapasConcluidos} de ${assunto.totalMapas} mapas concluídos`}
              >
                <span className="scr-subject-icon" aria-hidden="true">
                  {assunto.icone}
                </span>

                <h2>{assunto.nome}</h2>

                <span
                  className="scr-progress-track"
                  role="progressbar"
                  aria-label={`Progresso em ${assunto.nome}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(assunto.percentual)}
                >
                  <span style={{ width: `${assunto.percentual}%` }} />
                </span>

                <p>
                  {assunto.mapasConcluidos} de {assunto.totalMapas} mapas concluídos
                </p>

                <strong>
                  ★ {assunto.estrelas} de {assunto.maxEstrelas}
                  {assunto.totalMapas > 0 &&
                  assunto.mapasConcluidos === assunto.totalMapas
                    ? ' · completo'
                    : ''}
                </strong>
              </button>
            );
          })}
        </div>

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

          {assuntos.length > 0 && (
            <button
              ref={playButtonRef}
              className="scr-button"
              type="button"
              onFocus={() => setFocusZone('footer')}
              onClick={() => onSelecionarAssunto(selectedIndex)}
            >
              Jogar: {assuntos[selectedIndex]?.nome}
            </button>
          )}
        </footer>
      </section>
    </main>
  );
}