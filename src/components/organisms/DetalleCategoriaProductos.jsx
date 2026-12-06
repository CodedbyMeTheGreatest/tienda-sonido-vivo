import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import InsigniaStock from "../atoms/InsigniaStock";
import Paginacion from "../molecules/Paginacion";
import { formatearClp } from "../../utils/reporteUtils";
import { paginarLista } from "../../utils/paginacionUtils";

function DetalleCategoriaProductos(props) {
  const categoria = props.categoria;
  const productos = props.productos ?? [];
  const onCerrar = props.onCerrar;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [categoria, productos.length]);

  if (!categoria) return null;

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(productos, pagina, 6);

  return (
    <article className="panel-card mt-4">
      <div className="panel-card-header panel-card-header-centrado">
        <h3 className="panel-card-titulo mb-1">Productos en {categoria}</h3>
        <small className="text-muted d-block mb-2">{productos.length} referencia(s) encontrada(s)</small>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onCerrar}>
          Cerrar vista
        </button>
      </div>

      {productos.length === 0 ? (
        <p className="mensaje-vacio">Esta categoría aún no tiene productos asociados.</p>
      ) : (
        <div className="tabla-scroll">
          <Table hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th className="text-end">Precio</th>
                <th className="text-center">Disponibilidad</th>
              </tr>
            </thead>
            <tbody>
              {itemsPagina.map((p) => (
                <tr key={p.id}>
                  <td className="text-muted fw-semibold">{p.codigo}</td>
                  <td className="fw-semibold">{p.nombre}</td>
                  <td className="text-end">{formatearClp(p.precio)}</td>
                  <td className="text-center">
                    <InsigniaStock stock={p.stock} />
                  </td>
                </tr>
              ))}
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

export default DetalleCategoriaProductos;