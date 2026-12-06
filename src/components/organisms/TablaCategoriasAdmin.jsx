import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import InsigniaStock from "../atoms/InsigniaStock";
import Paginacion from "../molecules/Paginacion";
import { paginarLista } from "../../utils/paginacionUtils";

function TablaCategoriasAdmin(props) {
  const categorias = props.categorias ?? [];
  const categoriaSeleccionada = props.categoriaSeleccionada;
  const onSeleccionar = props.onSeleccionar;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [categorias.length]);

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(categorias, pagina, 6);

  return (
    <article className="panel-card">
      <div className="panel-card-header panel-card-header-centrado">
        <h3 className="panel-card-titulo">Familias del catálogo</h3>
        <small className="text-muted">Selecciona una categoría para inspeccionar sus referencias</small>
      </div>

      {categorias.length === 0 ? (
        <p className="mensaje-vacio">No hay categorías registradas.</p>
      ) : (
        <div className="tabla-scroll">
          <Table hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Categoría</th>
                <th className="text-center">Referencias</th>
                <th className="text-center">Stock acumulado</th>
                <th className="text-end">Detalle</th>
              </tr>
            </thead>
            <tbody>
              {itemsPagina.map((c) => {
                const activa = categoriaSeleccionada === c.categoria;
                return (
                  <tr key={c.categoria} className={activa ? "table-active" : ""}>
                    <td className="fw-bold">{c.categoria}</td>
                    <td className="text-center">{c.productos}</td>
                    <td className="text-center">
                      <InsigniaStock stock={c.stockTotal} umbral={10} />
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className={activa ? "btn btn-sm btn-dark" : "btn btn-sm btn-outline-danger"}
                        onClick={() => onSeleccionar(activa ? "" : c.categoria)}
                      >
                        {activa ? "Ocultar productos" : "Ver productos"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      )}

      <Paginacion
        paginaActual={paginaSegura}
        totalPaginas={totalPaginas}
        onCambiarPagina={setPagina}
      />
    </article>
  );
}

export default TablaCategoriasAdmin;