import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import Boton from "../atoms/Boton";
import Precio from "../atoms/Precio";
import BotonAvanzarEstado from "../molecules/BotonAvanzarEstado";
import Paginacion from "../molecules/Paginacion";
import { paginarLista } from "../../utils/paginacionUtils";

function TablaPedidos(props) {
  const pedidos = props.pedidos ?? [];
  const actualizandoId = props.actualizandoId ?? null;
  const onAvanzarEstado = props.onAvanzarEstado;
  const onVerDetalle = props.onVerDetalle;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [pedidos.length]);

  if (pedidos.length === 0) {
    return <div className="mensaje-vacio">No hay pedidos para mostrar.</div>;
  }

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(pedidos, pagina, 10);

  return (
    <>
      <div className="tabla-scroll">
        <Table hover className="align-middle mb-0">
          <thead>
            <tr>
              <th>N° pedido</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Entrega</th>
              <th>Total</th>
              <th>Estado</th>
              <th className="texto-centro">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {itemsPagina.map((p) => (
              <tr key={p.id}>
                <td className="text-muted fw-semibold">{p.numero}</td>
                <td>{new Date(p.fecha).toLocaleString("es-CL")}</td>
                <td className="fw-semibold">{p.clienteNombre ?? `Cliente #${p.usuarioId}`}</td>
                <td>
                  {p.entrega.tipo}
                  {p.entrega.direccion && (
                    <div className="detalle-subtexto">{p.entrega.direccion}</div>
                  )}
                </td>
                <td className="fw-semibold">
                  <Precio precio={p.total} />
                </td>
                <td>
                  <BotonAvanzarEstado
                    estado={p.estado}
                    cargando={actualizandoId === p.id}
                    alAvanzar={(siguienteEstado) => onAvanzarEstado(p, siguienteEstado)}
                  />
                </td>
                <td>
                  <div className="acciones-tabla">
                    <Boton
                      className="btn-editar"
                      alHacerClick={() => onVerDetalle(p.id)}
                      texto="Ver detalle"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Paginacion
        paginaActual={paginaSegura}
        totalPaginas={totalPaginas}
        onCambiarPagina={setPagina}
      />
    </>
  );
}

export default TablaPedidos;