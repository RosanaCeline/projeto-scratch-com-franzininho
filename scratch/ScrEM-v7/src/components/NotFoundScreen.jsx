import { useEffect, useRef } from 'react';

import PixelRobot from './PixelRobot.jsx';

/**
 * Página 404: o "0" é uma casa de água (azul) onde o robô escorregou
 * e ficou boiando, tristinho, entre os dois "4".
 */
export default function NotFoundScreen({ onVoltar }) {
  const botaoRef = useRef(null);

  useEffect(() => {
    botaoRef.current?.focus({ preventScroll: true });

    function aoTeclar(evento) {
      if ((evento.key === 'Escape' || evento.key === 'Backspace') && !evento.repeat) {
        evento.preventDefault();
        onVoltar();
      }
    }

    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [onVoltar]);

  return (
    <main className="scr-404 scr-screen-enter" aria-labelledby="scr-404-title">
      <div className="scr-404-cena" aria-hidden="true">
        <div className="scr-game-cell terrain-n scr-404-quatro"><span>4</span></div>
        <div className="scr-game-cell terrain-a scr-404-poca" />
        <div className="scr-game-cell terrain-n scr-404-quatro"><span>4</span></div>

        {/* O palco recorta o robô na borda de baixo da casa de água. */}
        <div className="scr-404-palco">
          <div className="scr-404-robo">
            <PixelRobot direction="baixo" humor="triste" andando={false} />
          </div>
          <i className="scr-404-gota" />
        </div>

        <div className="scr-404-agua" />
        <i className="scr-404-onda" />
        <i className="scr-404-onda" />
        <i className="scr-404-respingo" />
        <i className="scr-404-respingo" />
      </div>

      <p className="scr-404-codigo">Erro 404</p>
      <h1 id="scr-404-title">Ops! Essa página escorregou.</h1>
      <p className="scr-404-texto">
        O robô pisou na água e deslizou para uma casa que não existe no tabuleiro.
      </p>

      <button ref={botaoRef} className="scr-button" type="button" onClick={onVoltar}>
        Voltar ao início
      </button>
    </main>
  );
}
