import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import Boton from "../atoms/Boton";
import { Insignia } from "../atoms/Insignia";
import InsigniaStock from "../atoms/InsigniaStock";
import Precio from "../atoms/Precio";
import Paginacion from "../molecules/Paginacion";
import { paginarLista } from "../../utils/paginacionUtils";

function TablaProductos(props) {
  const productos = props.productos ?? [];
  const soloStock = props.soloStock ?? false;
  const onEditar = props.onEditar;
  const onEliminar = props.onEliminar;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [productos.length]);

  if (productos.length === 0) {
    return (
      <div className="mensaje-vacio">
        No hay productos que coincidan con los criterios seleccionados.
      </div>
    );
  }

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(productos, pagina, 10);

  return (
    <>
      <div className="tabla-scroll">
        <Table hover className="align-middle mb-0 tabla-productos">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th className="text-center">Stock</th>
              <th className="texto-centro">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {itemsPagina.map((p) => (
              <tr key={p.id ?? p.codigo}>
                <td className="text-muted fw-semibold">{p.codigo}</td>
                <td>
                  <strong>{p.nombre}</strong>
                  {(p.marca || p.modelo) && (
                    <div className="detalle-subtexto">
                      {p.marca} {p.modelo}
                    </div>
                  )}
                </td>
                <td>
                  <Insignia tone="neutral">{p.categoria}</Insignia>
                </td>
                <td className="fw-semibold">
                  <Precio precio={p.precio} />
                </td>
                <td className="text-center">
                  <InsigniaStock stock={p.stock} />
                </td>
                <td>
                  <div className="acciones-tabla">
                    <Boton
                      className="btn-editar"
                      alHacerClick={() => onEditar(p)}
                      texto={soloStock ? "Editar stock" : "Editar"}
                    />
                    {onEliminar && (
                      <Boton
                        className="btn-eliminar"
                        alHacerClick={() => onEliminar(p)}
                        texto="Eliminar"
                      />
                    )}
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

export default TablaProductos;