import Carrossel from './Carrossel.jsx';
import useSelecaoCarrossel from '../hooks/useSelecaoCarrossel.js';

export default function SubjectsScreen({
  tela,
  assuntos = [],
  indiceInicial = 0,
  onSelecionarAssunto,
  onVoltar
}) {
  const ativo = tela === 'assuntos';

  const {
    selecionado,
    setSelecionado,
    zona,
    setZona,
    cartoesRef,
    voltarRef,
    jogarRef,
    anterior,
    proximo
  } = useSelecaoCarrossel({
    ativo,
    total: assuntos.length,
    indiceInicial,
    onEscolher: onSelecionarAssunto,
    onVoltar
  });

  if (!ativo) return null;

  const atual = assuntos[selecionado];

  return (
    <main className="scr-menu scr-react-menu scr-screen-enter" aria-labelledby="scr-subjects-title">
      <section className="scr-page">
        <header className="scr-page-heading">
          <h1 id="scr-subjects-title">Escolha um assunto</h1>
          <p>
            Matemática · Ensino Médio
            {assuntos.length > 0 && (
              <span className="scr-subject-counter">
                {' '}· {selecionado + 1} de {assuntos.length}
              </span>
            )}
          </p>
        </header>

        <Carrossel
          className="scr-subject-carousel"
          rotulo="Lista de assuntos"
          indice={selecionado}
          total={assuntos.length}
          rotuloAnterior="Assunto anterior"
          rotuloProximo="Próximo assunto"
          onAnterior={anterior}
          onProximo={proximo}
        >
          {assuntos.map((assunto, index) => {
            const completo = assunto.totalMapas > 0 &&
              assunto.mapasConcluidos === assunto.totalMapas;

            return (
              <button
                ref={el => {
                  cartoesRef.current[index] = el;
                }}
                className={`scr-card scr-subject-card ${
                  index === selecionado && zona === 'carousel' ? 'is-selected' : ''
                }`}
                key={assunto.id}
                type="button"
                aria-current={index === selecionado ? 'true' : undefined}
                style={{ '--subject-color': assunto.cor }}
                onFocus={() => {
                  setZona('carousel');
                  setSelecionado(index);
                }}
                onClick={() => onSelecionarAssunto(index)}
              >
                <span className="scr-subject-icon" aria-hidden="true">
                  {assunto.icone}
                </span>

                <span className="scr-subject-name">{assunto.nome}</span>

                <span className="scr-progress-track" aria-hidden="true">
                  <span style={{ width: `${assunto.percentual}%` }} />
                </span>

                <span className="scr-subject-meta">
                  {assunto.mapasConcluidos} de {assunto.totalMapas} mapas concluídos
                </span>

                <span className="scr-subject-stars">
                  <span aria-hidden="true">★</span> {assunto.estrelas} de {assunto.maxEstrelas}
                  <span className="scr-visually-hidden"> estrelas</span>
                  {completo ? ' · completo' : ''}
                </span>
              </button>
            );
          })}
        </Carrossel>

        <footer className="scr-page-actions">
          <button
            ref={voltarRef}
            className="scr-button secondary"
            type="button"
            onFocus={() => setZona('footer')}
            onClick={onVoltar}
          >
            Voltar
          </button>

          {atual && (
            <button
              ref={jogarRef}
              className="scr-button"
              type="button"
              onFocus={() => setZona('footer')}
              onClick={() => onSelecionarAssunto(selecionado)}
            >
              Jogar: {atual.nome}
            </button>
          )}
        </footer>
      </section>
    </main>
  );
}
