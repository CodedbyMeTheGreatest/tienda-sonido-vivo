import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import Boton from "../atoms/Boton";
import { Insignia } from "../atoms/Insignia";
import Paginacion from "../molecules/Paginacion";
import { paginarLista } from "../../utils/paginacionUtils";

function TablaUsuarios(props) {
  const usuarios = props.usuarios ?? [];
  const onEditar = props.onEditar;
  const onEliminar = props.onEliminar;
  const onActivar = props.onActivar;

  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
  }, [usuarios.length]);

  if (usuarios.length === 0) {
    return <div className="mensaje-vacio">No hay usuarios que coincidan con la búsqueda.</div>;
  }

  const { itemsPagina, totalPaginas, paginaSegura } = paginarLista(usuarios, pagina, 10);

  return (
    <>
      <div className="tabla-scroll">
        <Table hover className="align-middle mb-0 tabla-usuarios">
          <thead>
            <tr>
              <th>RUN</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th className="texto-centro">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {itemsPagina.map((u) => (
              <tr key={u.id}>
                <td className="text-muted fw-semibold">{u.run}</td>
                <td>
                  <strong>{u.nombres} {u.apellidos}</strong>
                </td>
                <td>{u.correo}</td>
                <td>
                  <Insignia tone={u.rol === "Administrador" ? "success" : "neutral"}>
                    {u.rol}
                  </Insignia>
                </td>
                <td>
                  <Insignia tone={u.activo ? "success" : "neutral"}>
                    {u.activo ? "Activo" : "Inactivo"}
                  </Insignia>
                </td>
                <td>
                  <div className="acciones-tabla">
                    <Boton className="btn-editar" alHacerClick={() => onEditar(u)} texto="Editar" />
                    {u.activo ? (
                      <Boton className="btn-eliminar" alHacerClick={() => onEliminar(u)} texto="Desactivar" />
                    ) : (
                      <Boton className="btn-editar" alHacerClick={() => onActivar(u)} texto="Activar" />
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

export default TablaUsuarios;