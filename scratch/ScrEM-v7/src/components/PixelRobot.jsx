import { CORES } from '../game/constants.js';

// Cada linha tem 10 colunas. o contorno, y corpo, w tela, e olhos,
// c bochecha, r antena, s sombra do corpo, g pernas.
const ROBO_FRENTE = [
  '....rr....', '....oo....', '..oooooo..', '.oyyyyyyo.', '.owwwwwwo.',
  '.owewwewo.', '.ocwoowco.', '..oooooo..', '..oyyyyo..', '..oyssyo..', '..og..go..'
];
const ROBO_COSTAS = [
  '....rr....', '....oo....', '..oooooo..', '.oyyyyyyo.', '.oyssssyo.',
  '.oyyyyyyo.', '.oyssssyo.', '..oooooo..', '..oyyyyo..', '..oyssyo..', '..og..go..'
];
const ROBO_LADO = [
  '...rr.....', '...oo.....', '..oooooo..', '.oyyyyyyo.', '.oyywwwwo.',
  '.oyywewwo.', '.oyyyyyyo.', '..oooooo..', '..oyyyyo..', '..oyssyo..', '..og..go..'
];

const CORES_ROBO = {
  o: CORES.navy,
  y: '#ffd23f',
  w: '#e8f6ff',
  e: CORES.navy,
  c: '#ff6fa0',
  r: CORES.vermelho,
  s: CORES.amareloSombra,
  g: '#6b6f9c'
};

/* Robô pixelado (SVG: pixels nítidos em qualquer tamanho). */
export default function PixelRobot({ direction, humor, andando, className = '' }) {
  const espelhar = direction === 'esquerda';

  const sprite = direction === 'cima'
    ? ROBO_COSTAS
    : direction === 'direita' || direction === 'esquerda'
      ? ROBO_LADO
      : ROBO_FRENTE;

  const pixels = [];

  sprite.forEach((linha, r) => {
    [...linha].forEach((ch, c) => {
      if (ch === '.') return;

      pixels.push(
        <rect
          key={`${r}-${c}`}
          x={c}
          y={r}
          width="1"
          height="1"
          fill={CORES_ROBO[ch]}
        />
      );
    });
  });

  return (
    <svg
      className={`scr-game-robot-art ${andando ? 'walking' : ''} ${className}`}
      viewBox="0 0 10 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* sombra no chão */}
      <ellipse cx="5" cy="11.3" rx="3.4" ry="0.6" fill="rgba(13,13,107,0.18)" />

      <g transform={espelhar ? 'translate(10 0) scale(-1 1)' : undefined}>
        {pixels}
      </g>

      {/* lágrima quando está triste */}
      {humor === 'triste' && (
        <rect x="9" y="1" width="1" height="2" fill={CORES.azul} />
      )}
    </svg>
  );
}
