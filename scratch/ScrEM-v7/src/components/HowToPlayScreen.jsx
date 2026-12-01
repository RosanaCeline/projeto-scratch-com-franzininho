
import { useEffect } from 'react';

const STEPS = [
  {
    title: 'Leia a missão',
    description: 'Ela diz qual casa com número o personagem precisa alcançar.'
  },
  {
    title: 'Monte o caminho',
    description: 'Use as setas ou WASD. Cada tecla é um passo para a casa ao lado.'
  },
  {
    title: 'Respeite as cores',
    description: null
  },
  {
    title: 'Ganhe estrelas',
    description: 'Quanto menos passos, mais estrelas. ★★★ é o melhor caminho possível.'
  },
];

const SHORTCUTS = [
  { keys: ['↑ ↓ ← →', 'WASD'], label: 'Mover' },
  { keys: ['Enter', 'Espaço'], label: 'Executar' },
  { keys: ['Backspace'], label: 'Desfazer' },
  { keys: ['Delete'], label: 'Limpar' },
  { keys: ['H'], label: 'Dica' },
  { keys: ['Esc'], label: 'Sair' },
];

export default function HowToPlayScreen({
  tela,
  custoChoque = 3,
  onVoltar,
  onComecar
}) {
  const ativo = tela === 'como';

  // Esc ou Backspace voltam ao início.
  useEffect(() => {
    if (!ativo) return undefined;

    function aoTeclar(evento) {
      if (evento.repeat) return;
      if (evento.key !== 'Escape' && evento.key !== 'Backspace') return;

      evento.preventDefault();
      evento.stopPropagation();
      onVoltar();
    }

    window.addEventListener('keydown', aoTeclar, true);
    return () => window.removeEventListener('keydown', aoTeclar, true);
  }, [ativo, onVoltar]);

  if (!ativo) return null;

  return (
    <main className="scr-menu scr-react-menu scr-screen-enter" aria-labelledby="scr-how-title">
      <section className="scr-page">
        <header className="scr-page-heading">
          <h1 id="scr-how-title">Como jogar</h1>
        </header>

        <ol className="scr-how-grid">
          {STEPS.map((step, index) => (
            <li className="scr-card scr-how-card" key={step.title}>
              <span className="scr-step" aria-hidden="true">{index + 1}</span>
              <h2>{step.title}</h2>
              <p>
                {step.description ??
                  `Vermelho perde o passo; azul escorrega; amarelo custa ${custoChoque} passos; verde leva ao outro verde.`}
              </p>
            </li>
          ))}
        </ol>

        <aside className="scr-keyboard-card" aria-label="Atalhos de teclado">
          <h2>Controles</h2>
          <div className="scr-key-list">
            {SHORTCUTS.map((item) => (
              <div className="scr-key-item" key={item.label}>
                <span className="scr-key-combo">
                  {item.keys.map((key, i) => (
                    <span key={key} className="scr-key-group">
                      {i > 0 && <span className="scr-key-or"> ou </span>}
                      <kbd className="scr-kbd">{key}</kbd>
                    </span>
                  ))}
                </span>
                <span className="scr-key-label">{item.label}</span>
              </div>
            ))}
          </div>
        </aside>
        
        <footer className="scr-page-actions">
          <button
            className="scr-button secondary"
            type="button"
            onClick={onVoltar}
          >
            Voltar
          </button>

          <button
            className="scr-button"
            type="button"
            data-autofocus
            onClick={onComecar}
          >
            Começar
          </button>
        </footer>
      </section>
    </main>
  );
}
