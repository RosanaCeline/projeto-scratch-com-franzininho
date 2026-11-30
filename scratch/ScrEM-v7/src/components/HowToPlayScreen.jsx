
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
  { keys: ['Enter'], label: 'Executar' },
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
  if (tela !== 'como') return null;

  return (
    <main className="scr-menu scr-react-menu" aria-label="Como jogar ScrEM">
      <section className="scr-page">
        <header className="scr-page-heading">
          <h1>Como jogar</h1>
        </header>

        <div className="scr-how-grid">
          {STEPS.map((step, index) => (
            <article className="scr-card scr-how-card" key={step.title}>
              <span className="scr-step">{index + 1}</span>
              <h2>{step.title}</h2>
              <p>
                {step.description ??
                  `Vermelho perde o passo; azul escorrega; amarelo custa ${custoChoque} passos; verde leva ao outro verde.`}
              </p>
            </article>
          ))}
        </div>

        <aside className="scr-keyboard-card" aria-label="Atalhos de teclado">
          <h2>Controles</h2>
          <div className="scr-key-list">
            {SHORTCUTS.map((item) => (
              <div className="scr-key-item" key={item.label}>
                <span className="scr-key-combo">
                  {item.keys.map((key, i) => (
                    <span key={key} className="scr-key-group">
                      {i > 0 && <span className="scr-key-or">ou</span>}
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
            onClick={onComecar}
          >
            Começar
          </button>
        </footer>
      </section>
    </main>
  );
}
