import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import { Alert } from "react-bootstrap";
import Paginacion from "../molecules/Paginacion";
import { formatearClp } from "../../utils/reporteUtils";
import { paginarLista } from "../../utils/paginacionUtils";

const CLASE_ESTADO = {
  "En preparación": "btn-estado btn-estado-amber",
  Despachado: "btn-estado btn-estado-blue",
  Entregado: "btn-estado btn-estado-green",
  Cancelado: "btn-estado btn-estado-red",
};

function ResumenPedidosActivos(props) {
  const pedidos = props.pedidos ?? [];
  const cargando = props.cargando ?? false;
  const onVerTodos = props.onVerTodos;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [pedidos.length]);

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(pedidos, pagina, 5);

  return (
    <article className="panel-card h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="panel-card-header panel-card-header-centrado">
          <h3 className="panel-card-titulo">Pedidos por gestionar</h3>
          <small className="text-muted d-block mb-2">
            Órdenes en preparación o en tránsito
          </small>
          <button
            type="button"
            className="btn btn-sm btn-outline-dark"
            onClick={onVerTodos}
          >
            Ver todos los pedidos
          </button>
        </div>

        {cargando ? (
          <p className="mensaje-vacio">Cargando pedidos...</p>
        ) : pedidos.length === 0 ? (
          <Alert variant="light" className="border mb-0 text-center">
            No hay pedidos pendientes de gestión en este momento.
          </Alert>
        ) : (
          <div className="tabla-scroll">
            <Table hover className="align-middle mb-0">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Estado</th>
                  <th className="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                {itemsPagina.map((ped) => (
                  <tr key={ped.id}>
                    <td className="fw-bold">#{ped.id}</td>
                    <td>
                      <span className={CLASE_ESTADO[ped.estado] || "badge bg-secondary"}>
                        {ped.estado}
                      </span>
                    </td>
                    <td className="text-end fw-semibold">
                      {formatearClp(ped.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </div>

      <Paginacion
        paginaActual={paginaSegura}
        totalPaginas={totalPaginas}
        onCambiarPagina={setPagina}
      />
    </article>
  );
}

export default ResumenPedidosActivos;