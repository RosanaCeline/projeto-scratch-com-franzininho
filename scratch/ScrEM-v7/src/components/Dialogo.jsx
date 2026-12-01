import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/**
 * Janela modal acessível usando o <dialog> nativo.
 *
 * - showModal() prende o foco dentro da janela e deixa o resto da página
 *   inerte (Tab não "vaza" para os botões do fundo).
 * - Esc dispara onCancelar (quem chama decide o que fazer).
 * - Clique fora do cartão dispara onCancelar se fecharAoClicarFora = true.
 *
 * O foco inicial vai para o botão marcado com data-autofocus.
 */
const Dialogo = forwardRef(function Dialogo({
  rotuloId,
  className = '',
  onCancelar,
  fecharAoClicarFora = true,
  children
}, ref) {
  const dialogRef = useRef(null);
  const cancelarRef = useRef(onCancelar);
  cancelarRef.current = onCancelar;

  useImperativeHandle(ref, () => dialogRef.current, []);

  useEffect(() => {
    const dialogo = dialogRef.current;
    if (!dialogo) return undefined;

    if (!dialogo.open) {
      try {
        dialogo.showModal();
      } catch {
        dialogo.setAttribute('open', '');
      }
    }

    dialogo.querySelector('[data-autofocus]')?.focus({ preventScroll: true });

    // Esc: o navegador dispara "cancel". Impedimos o fechamento nativo
    // para que o estado do React continue sendo a fonte da verdade.
    function aoCancelar(evento) {
      evento.preventDefault();
      cancelarRef.current?.();
    }

    // Alguns navegadores fecham mesmo assim depois de Esc repetido.
    // O evento "close" chega depois (assíncrono): se a janela já foi reaberta
    // (ex.: React StrictMode desmonta e remonta no modo dev), ignora —
    // senão a janela "se fecharia sozinha" e pularia a missão.
    function aoFechar() {
      if (dialogo.open) return;
      cancelarRef.current?.();
    }

    dialogo.addEventListener('cancel', aoCancelar);
    dialogo.addEventListener('close', aoFechar);

    return () => {
      dialogo.removeEventListener('cancel', aoCancelar);
      dialogo.removeEventListener('close', aoFechar);
      if (dialogo.open) dialogo.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="scr-dialog"
      aria-labelledby={rotuloId}
      onClick={evento => {
        // O próprio <dialog> só recebe o clique quando ele cai fora do cartão.
        if (fecharAoClicarFora && evento.target === dialogRef.current) {
          cancelarRef.current?.();
        }
      }}
    >
      <section className={`scr-game-modal ${className}`}>
        {children}
      </section>
    </dialog>
  );
});

export default Dialogo;
