import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import { Alert } from "react-bootstrap";
import InsigniaStock from "../atoms/InsigniaStock";
import Paginacion from "../molecules/Paginacion";
import { paginarLista } from "../../utils/paginacionUtils";

function TablaStockCritico(props) {
  const productos = props.productos ?? [];
  const umbral = props.umbral ?? 5;
  const cargando = props.cargando ?? false;
  const onCambiarUmbral = props.onCambiarUmbral;
  const onEditarStock = props.onEditarStock;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [umbral, productos.length]);

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(productos, pagina, 5);

  return (
    <article className="panel-card h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="panel-card-header panel-card-header-centrado">
          <h3 className="panel-card-titulo">Alertas de stock crítico</h3>
          <small className="text-muted d-block mb-2">
            Productos con {umbral} unidades o menos en bodega
          </small>

          <div className="d-inline-flex align-items-center justify-content-center gap-2">
            <label htmlFor="umbral-inicio" className="form-label mb-0 small fw-semibold">
              Umbral máximo:
            </label>
            <input
              id="umbral-inicio"
              type="number"
              min="0"
              max="50"
              className="form-control form-control-sm text-center"
              style={{ width: "72px" }}
              value={umbral}
              onChange={(e) => onCambiarUmbral(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        </div>

        {cargando ? (
          <p className="mensaje-vacio">Verificando inventario...</p>
        ) : productos.length === 0 ? (
          <Alert variant="success" className="mb-0 text-center">
            Todo en orden: ningún producto tiene stock de {umbral} unidades o menos.
          </Alert>
        ) : (
          <div className="tabla-scroll">
            <Table hover className="align-middle mb-0">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th className="text-center">Stock</th>
                  <th className="text-end">Acción</th>
                </tr>
              </thead>
              <tbody>
                {itemsPagina.map((p) => (
                  <tr key={p.id}>
                    <td className="text-muted fw-semibold">{p.codigo}</td>
                    <td>
                      <div className="fw-semibold">{p.nombre}</div>
                      <small className="text-muted">{p.categoria}</small>
                    </td>
                    <td className="text-center">
                      <InsigniaStock stock={p.stock} umbral={umbral} />
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn-editar"
                        onClick={() => onEditarStock(p)}
                      >
                        Reponer
                      </button>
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

export default TablaStockCritico;