import { useCallback, useEffect, useRef, useState } from 'react';

// Duração da rolagem: curta para distâncias pequenas, nunca lenta demais.
const DURACAO_MIN = 200;
const DURACAO_MAX = 420;

function reduzirMovimento() {
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function Seta({ direcao }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d={direcao === 'anterior' ? 'M14.5 6l-6 6 6 6' : 'M9.5 6l6 6-6 6'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Faixa horizontal de cartões.
 *
 * - Centraliza o cartão `indice` com uma animação própria (requestAnimationFrame).
 *   Diferente de scrollIntoView({ behavior: 'smooth' }), ela pode ser
 *   redirecionada no meio do caminho sem travar quando a tecla fica apertada.
 * - Ao dar a volta (do último para o primeiro e vice-versa), pula direto,
 *   com um esmaecer rápido, em vez de rolar por todos os cartões.
 * - Bordas em degradê só do lado em que ainda há conteúdo.
 * - Setas discretas que aparecem ao passar o mouse (somem em telas de toque).
 */
export default function Carrossel({
  className = '',
  rotulo,
  indice,
  total,
  rotuloAnterior = 'Anterior',
  rotuloProximo = 'Próximo',
  onAnterior,
  onProximo,
  children
}) {
  const trilhaRef = useRef(null);
  const animacaoRef = useRef(0);
  const posicionadoRef = useRef(false);
  const indiceAnteriorRef = useRef(indice);
  const [bordas, setBordas] = useState({ esquerda: false, direita: false });

  const atualizarBordas = useCallback(() => {
    const trilha = trilhaRef.current;
    if (!trilha) return;

    const esquerda = trilha.scrollLeft > 2;
    const direita = trilha.scrollLeft + trilha.clientWidth < trilha.scrollWidth - 2;

    setBordas(atual =>
      atual.esquerda === esquerda && atual.direita === direita
        ? atual
        : { esquerda, direita }
    );
  }, []);

  // Observa rolagem manual (arrastar/trackpad) e mudanças de tamanho.
  useEffect(() => {
    const trilha = trilhaRef.current;
    if (!trilha) return undefined;

    atualizarBordas();
    trilha.addEventListener('scroll', atualizarBordas, { passive: true });

    const observador = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(atualizarBordas)
      : null;
    observador?.observe(trilha);

    return () => {
      trilha.removeEventListener('scroll', atualizarBordas);
      observador?.disconnect();
    };
  }, [atualizarBordas, total]);

  const rolarPara = useCallback(alvo => {
    const trilha = trilhaRef.current;
    if (!trilha) return;

    cancelAnimationFrame(animacaoRef.current);

    const inicio = trilha.scrollLeft;
    const distancia = alvo - inicio;

    if (Math.abs(distancia) < 1) {
      trilha.classList.remove('is-animating');
      return;
    }

    if (reduzirMovimento()) {
      trilha.scrollLeft = alvo;
      return;
    }

    const duracao = Math.min(
      DURACAO_MAX,
      DURACAO_MIN + Math.abs(distancia) * 0.25
    );
    const comeco = performance.now();

    // Sem snap durante a animação: senão o navegador "puxa" de volta.
    trilha.classList.add('is-animating');

    const quadro = agora => {
      const progresso = Math.min(1, (agora - comeco) / duracao);
      const suave = 1 - Math.pow(1 - progresso, 3);

      trilha.scrollLeft = inicio + distancia * suave;

      if (progresso < 1) {
        animacaoRef.current = requestAnimationFrame(quadro);
      } else {
        trilha.classList.remove('is-animating');
      }
    };

    animacaoRef.current = requestAnimationFrame(quadro);
  }, []);

  // Centraliza o cartão selecionado.
  useEffect(() => {
    const trilha = trilhaRef.current;
    const cartao = trilha?.children[indice];
    if (!trilha || !cartao) return;

    const maximo = trilha.scrollWidth - trilha.clientWidth;
    const alvo = cartao.offsetLeft + cartao.offsetWidth / 2 - trilha.clientWidth / 2;

    const destino = Math.max(0, Math.min(maximo, alvo));

    const anterior = indiceAnteriorRef.current;
    indiceAnteriorRef.current = indice;

    // Na primeira vez, já abre no lugar certo (sem animação de entrada).
    if (!posicionadoRef.current) {
      posicionadoRef.current = true;
      trilha.scrollLeft = destino;
      atualizarBordas();
      return;
    }

    // Deu a volta na lista: pula direto para a outra ponta.
    if (Math.abs(indice - anterior) > 1) {
      cancelAnimationFrame(animacaoRef.current);
      trilha.classList.remove('is-animating', 'is-wrapping');
      trilha.scrollLeft = destino;
      atualizarBordas();

      if (!reduzirMovimento()) {
        void trilha.offsetWidth; // reinicia a animação se repetir rápido
        trilha.classList.add('is-wrapping');
      }
      return;
    }

    rolarPara(destino);
  }, [indice, total, rolarPara, atualizarBordas]);

  useEffect(() => () => cancelAnimationFrame(animacaoRef.current), []);

  return (
    <div
      className={`scr-carousel ${bordas.esquerda ? 'has-left' : ''} ${
        bordas.direita ? 'has-right' : ''
      }`}
    >
      {/* Setas: atalho para o mouse. O teclado já usa ← →, por isso ficam fora do Tab. */}
      <button
        className="scr-carousel-arrow is-prev"
        type="button"
        tabIndex={-1}
        aria-label={rotuloAnterior}
        disabled={total <= 1}
        onClick={onAnterior}
      >
        <Seta direcao="anterior" />
      </button>

      <div
        ref={trilhaRef}
        className={`scr-carousel-track ${className}`}
        onAnimationEnd={evento => {
          if (evento.target === evento.currentTarget) {
            evento.currentTarget.classList.remove('is-wrapping');
          }
        }}
        role="group"
        aria-label={rotulo}
      >
        {children}
      </div>

      <button
        className="scr-carousel-arrow is-next"
        type="button"
        tabIndex={-1}
        aria-label={rotuloProximo}
        disabled={total <= 1}
        onClick={onProximo}
      >
        <Seta direcao="proximo" />
      </button>
    </div>
  );
}
