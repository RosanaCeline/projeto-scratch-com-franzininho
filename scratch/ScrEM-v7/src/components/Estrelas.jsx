// Estrela de 5 pontas com cantos arredondados (viewBox 24×24).
const CAMINHO =
  'M12 2.8l2.75 5.6 6.15.9-4.45 4.35 1.05 6.12L12 16.9l-5.5 2.87 1.05-6.12L3.1 9.3l6.15-.9z';

function Estrela({ ganha, atraso }) {
  return (
    <span
      className={`scr-estrela ${ganha ? 'is-ganha' : ''}`}
      style={{ '--atraso': `${atraso}ms` }}
    >
      <svg className="scr-estrela-vazia" viewBox="0 0 24 24">
        <path d={CAMINHO} />
      </svg>

      {ganha && (
        <svg className="scr-estrela-cheia" viewBox="0 0 24 24">
          <path d={CAMINHO} />
        </svg>
      )}
    </span>
  );
}

/**
 * Fileira de estrelas. As ganhas "enchem" de amarelo de baixo para cima,
 * uma depois da outra (`intervalo` ms entre elas, começando em `inicio`).
 *
 * Para leitores de tela é uma imagem só: "x de y estrelas".
 */
export default function Estrelas({
  ganhas = 0,
  total = 3,
  inicio = 0,
  intervalo = 140,
  rotulo,
  className = ''
}) {
  const valor = Math.max(0, Math.min(total, ganhas));

  return (
    <span
      className={`scr-estrelas ${className}`}
      role="img"
      aria-label={rotulo ?? `${valor} de ${total} estrelas`}
    >
      {Array.from({ length: total }, (_, i) => (
        <Estrela key={i} ganha={i < valor} atraso={inicio + i * intervalo} />
      ))}
    </span>
  );
}
