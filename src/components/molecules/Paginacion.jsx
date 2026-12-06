import { obtenerRangoPaginas } from "../../utils/paginacionUtils";

function Paginacion(props) {
  const paginaActual = props.paginaActual ?? 1;
  const totalPaginas = props.totalPaginas ?? 1;
  const onCambiarPagina = props.onCambiarPagina;

  if (totalPaginas <= 1) return null;

  const items = obtenerRangoPaginas(paginaActual, totalPaginas);

  return (
    <nav className="paginacion-contenedor mb-0" aria-label="Paginación de tabla">
      <button
        type="button"
        className="btn-paginacion"
        disabled={paginaActual <= 1}
        onClick={() => onCambiarPagina(paginaActual - 1)}
      >
        ‹ Anterior
      </button>

      <span className="paginacion-info-movil">
        Pág. {paginaActual} de {totalPaginas}
      </span>

      <div className="paginacion-numeros">
        {items.map((item, idx) =>
          item === "..." ? (
            <span key={`puntos-${idx}`} className="paginacion-puntos">
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={item === paginaActual ? "btn-pagina activa" : "btn-pagina"}
              onClick={() => onCambiarPagina(item)}
            >
              {item}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        className="btn-paginacion"
        disabled={paginaActual >= totalPaginas}
        onClick={() => onCambiarPagina(paginaActual + 1)}
      >
        Siguiente ›
      </button>
    </nav>
  );
}

export default Paginacion;