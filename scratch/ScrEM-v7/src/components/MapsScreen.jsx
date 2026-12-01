import Carrossel from './Carrossel.jsx';
import useSelecaoCarrossel from '../hooks/useSelecaoCarrossel.js';

const LEVEL_LABELS = {
  1: 'Fácil',
  2: 'Médio',
  3: 'Difícil'
};

// Volta ao último mapa jogado; senão, ao primeiro ainda não concluído.
function indiceDeEntrada(mapas, mapaInicialId) {
  const ultimo = mapas.findIndex(mapa => mapa.id === mapaInicialId);
  if (ultimo >= 0) return ultimo;

  const pendente = mapas.findIndex(mapa => !mapa.concluido);
  return pendente >= 0 ? pendente : 0;
}

export default function MapsScreen({
  tela,
  assunto,
  mapas = [],
  mapaInicialId = null,
  onIniciarMapa,
  onVoltar
}) {
  const ativo = tela === 'mapas';
  const corAssunto = assunto?.cor ?? '#0d0d6b';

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
    total: mapas.length,
    indiceInicial: indiceDeEntrada(mapas, mapaInicialId),
    onEscolher: indice => mapas[indice] && onIniciarMapa(mapas[indice].id),
    onVoltar
  });

  if (!ativo) return null;

  const atual = mapas[selecionado];

  return (
    <main className="scr-menu scr-react-menu scr-screen-enter" aria-labelledby="scr-maps-title">
      <section className="scr-page">
        <header
          className="scr-page-heading scr-map-heading"
          style={{ '--subject-color': corAssunto }}
        >
          <h1 id="scr-maps-title">{assunto?.nome ?? 'Mapas'}</h1>
          <p>
            {assunto?.mapasDescricao}
            {mapas.length > 0 && (
              <span className="scr-subject-counter">
                {assunto?.mapasDescricao ? ' · ' : ''}Mapa {selecionado + 1} de {mapas.length}
              </span>
            )}
          </p>
        </header>

        {mapas.length > 0 ? (
          <Carrossel
            className="scr-map-carousel"
            rotulo="Lista de mapas"
            indice={selecionado}
            total={mapas.length}
            rotuloAnterior="Mapa anterior"
            rotuloProximo="Próximo mapa"
            onAnterior={anterior}
            onProximo={proximo}
          >
            {mapas.map((mapa, index) => {
              const nivel = LEVEL_LABELS[mapa.nivel] ?? `Nível ${mapa.nivel}`;

              return (
                <button
                  ref={el => {
                    cartoesRef.current[index] = el;
                  }}
                  className={`scr-card scr-map-card ${
                    index === selecionado && zona === 'carousel' ? 'is-selected' : ''
                  }`}
                  key={mapa.id}
                  type="button"
                  aria-current={index === selecionado ? 'true' : undefined}
                  style={{ '--subject-color': corAssunto }}
                  onFocus={() => {
                    setZona('carousel');
                    setSelecionado(index);
                  }}
                  onClick={() => onIniciarMapa(mapa.id)}
                >
                  <span className="scr-map-badges">
                    <span className="scr-level" style={{ '--level-color': mapa.corNivel }}>
                      <span className="scr-visually-hidden">Dificuldade </span>{nivel}
                    </span>

                    {!mapa.fixo && (
                      <span className="scr-random">
                        <span className="scr-visually-hidden">, </span>Cores sorteadas
                      </span>
                    )}

                    {mapa.concluido && (
                      <span className="scr-completed">
                        <span className="scr-visually-hidden">, </span>
                        <span aria-hidden="true">✓</span> Concluído
                      </span>
                    )}
                  </span>

                  <span className="scr-map-name">{mapa.nome}</span>
                  <span className="scr-map-theme">{mapa.tema}</span>

                  <span className="scr-map-footer">
                    <span className="scr-map-meta">
                      {mapa.missoesNecessarias < mapa.totalMissoes
                        ? `Acerte ${mapa.missoesNecessarias} de ${mapa.totalMissoes} missões`
                        : `${mapa.totalMissoes} missões`}
                      {' · '}até {mapa.limite} passos
                    </span>

                    <span className="scr-map-stars">
                      <span aria-hidden="true">★</span> {mapa.estrelas} de {mapa.maxEstrelas}
                      <span className="scr-visually-hidden"> estrelas</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </Carrossel>
        ) : (
          <p className="scr-empty">Em breve, mais mapas neste assunto.</p>
        )}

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
              onClick={() => onIniciarMapa(atual.id)}
            >
              Jogar: {atual.nome}
            </button>
          )}
        </footer>
      </section>
    </main>
  );
}
