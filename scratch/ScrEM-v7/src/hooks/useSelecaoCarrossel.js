import { useCallback, useEffect, useRef, useState } from 'react';

// Ao segurar uma seta, avança no máximo um cartão a cada INTERVALO_REPETICAO ms.
// Nas pontas a lista dá a volta (do último vai direto para o primeiro).
const INTERVALO_REPETICAO = 130;

const TECLAS = {
  arrowright: 'direita', d: 'direita',
  arrowleft: 'esquerda', a: 'esquerda',
  arrowdown: 'baixo', s: 'baixo',
  arrowup: 'cima', w: 'cima',
  enter: 'confirmar', ' ': 'confirmar',
  escape: 'voltar', backspace: 'voltar'
};

/**
 * Seleção + teclado das telas com carrossel (Assuntos e Mapas).
 *
 * Duas zonas: o carrossel (← → trocam o cartão) e o rodapé (← → trocam
 * entre Voltar e Jogar). ↓ desce para o rodapé, ↑ volta ao carrossel.
 * Enter/Espaço confirmam; Esc/Backspace voltam.
 */
export default function useSelecaoCarrossel({
  ativo,
  total,
  indiceInicial = 0,
  onEscolher,
  onVoltar
}) {
  const [selecionado, setSelecionado] = useState(0);
  const [zona, setZona] = useState('carousel');
  const [ativoAntes, setAtivoAntes] = useState(false);

  const cartoesRef = useRef([]);
  const voltarRef = useRef(null);
  const jogarRef = useRef(null);
  const ultimoPassoRef = useRef(0);

  const limitar = useCallback(
    indice => Math.max(0, Math.min(Math.max(0, total - 1), indice)),
    [total]
  );

  // Ao entrar na tela, já renderiza com a seleção certa (sem "pular" depois).
  if (ativo !== ativoAntes) {
    setAtivoAntes(ativo);

    if (ativo) {
      setSelecionado(limitar(indiceInicial));
      setZona(total > 0 ? 'carousel' : 'footer');
    }
  }

  // Se a lista encolher, mantém a seleção dentro dela.
  useEffect(() => {
    if (selecionado > 0 && selecionado >= total) {
      setSelecionado(limitar(selecionado));
    }
  }, [total, selecionado, limitar]);

  // O foco acompanha o cartão selecionado.
  useEffect(() => {
    if (!ativo) return;

    if (total === 0) {
      voltarRef.current?.focus({ preventScroll: true });
      return;
    }

    if (zona === 'carousel') {
      cartoesRef.current[selecionado]?.focus({ preventScroll: true });
    }
  }, [ativo, selecionado, total, zona]);

  const anterior = useCallback(() => {
    if (total === 0) return;
    setZona('carousel');
    setSelecionado(atual => (atual - 1 + total) % total);
  }, [total]);

  const proximo = useCallback(() => {
    if (total === 0) return;
    setZona('carousel');
    setSelecionado(atual => (atual + 1) % total);
  }, [total]);

  // Teclado. Usa refs para ler sempre o estado atual sem recriar o listener.
  const estadoRef = useRef();
  estadoRef.current = { selecionado, zona, total, onEscolher, onVoltar };

  useEffect(() => {
    if (!ativo) return undefined;

    function aoTeclar(evento) {
      const acao = TECLAS[evento.key.toLowerCase()];
      if (!acao) return;

      const { selecionado, zona, total, onEscolher, onVoltar } = estadoRef.current;

      evento.preventDefault();
      evento.stopPropagation();

      if (acao === 'direita' || acao === 'esquerda') {
        if (zona === 'footer') {
          (acao === 'direita' ? jogarRef : voltarRef).current?.focus();
          return;
        }

        if (total === 0) return;

        // Segurando a tecla: ritmo constante.
        const agora = performance.now();
        if (evento.repeat && agora - ultimoPassoRef.current < INTERVALO_REPETICAO) {
          return;
        }
        ultimoPassoRef.current = agora;

        const passo = acao === 'direita' ? 1 : -1;
        setSelecionado((selecionado + passo + total) % total);
        return;
      }

      if (acao === 'baixo') {
        if (zona === 'carousel') {
          setZona('footer');
          voltarRef.current?.focus();
        }
        return;
      }

      if (acao === 'cima') {
        if (zona === 'footer' && total > 0) setZona('carousel');
        return;
      }

      if (acao === 'confirmar') {
        if (evento.repeat) return;

        if (zona === 'footer' &&
          (document.activeElement === voltarRef.current || total === 0)) {
          onVoltar();
        } else if (total > 0) {
          onEscolher(selecionado);
        }
        return;
      }

      if (acao === 'voltar' && !evento.repeat) {
        onVoltar();
      }
    }

    window.addEventListener('keydown', aoTeclar, true);
    return () => window.removeEventListener('keydown', aoTeclar, true);
  }, [ativo]);

  return {
    selecionado,
    setSelecionado,
    zona,
    setZona,
    cartoesRef,
    voltarRef,
    jogarRef,
    anterior,
    proximo
  };
}
