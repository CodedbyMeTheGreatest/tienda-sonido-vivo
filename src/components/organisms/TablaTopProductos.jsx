import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import Paginacion from "../molecules/Paginacion";
import { formatearClp } from "../../utils/reporteUtils";
import { paginarLista } from "../../utils/paginacionUtils";

function TablaTopProductos(props) {
  const productos = props.productos ?? [];
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [productos.length]);

  const maxUnidades = productos.reduce((max, p) => Math.max(max, Number(p.unidades || 0)), 0);
  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(productos, pagina, 5);

  return (
    <article className="panel-card">
      <div className="panel-card-header panel-card-header-centrado">
        <h3 className="panel-card-titulo">Productos más vendidos</h3>
        <small className="text-muted">Ranking por volumen y facturación</small>
      </div>

      {productos.length === 0 ? (
        <p className="mensaje-vacio">No hay ventas de productos en el período seleccionado.</p>
      ) : (
        <div className="tabla-scroll">
          <Table hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th style={{ minWidth: 160 }}>Unidades</th>
                <th className="text-end">Total vendido</th>
              </tr>
            </thead>
            <tbody>
              {itemsPagina.map((p) => {
                const porcentaje = maxUnidades > 0 ? Math.round((Number(p.unidades) / maxUnidades) * 100) : 0;
                return (
                  <tr key={p.codigo}>
                    <td className="text-muted fw-semibold">{p.codigo}</td>
                    <td className="fw-semibold">{p.nombre}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold" style={{ minWidth: 28 }}>{p.unidades}</span>
                        <div className="barra-progreso-mini flex-grow-1">
                          <div className="barra-progreso-relleno" style={{ width: `${porcentaje}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="text-end fw-bold">{formatearClp(p.total)}</td>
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

export default TablaTopProductos;