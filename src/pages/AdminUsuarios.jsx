import { useState, useEffect } from "react";
import { Alert, Form } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TablaUsuarios from "../components/organisms/TablaUsuarios";
import ModalFormularioUsuario from "../components/organisms/ModalFormularioUsuario";
import ModalConfirmacion from "../components/organisms/ModalConfirmacion";
import Boton from "../components/atoms/Boton";
import { useUsuarios } from "../context/UsuarioContext";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { filtrarUsuariosAdmin } from "../utils/adminFiltrosUtils";

function AdminUsuarios() {
  useTituloPagina("Administración de Usuarios");

  const { usuarios, cargando, error, recargar, actualizar, desactivar, activar, crear } = useUsuarios();
  useEffect(() => { recargar(); }, [recargar]);

  const [mostrarModalForm, setMostrarModalForm] = useState(false);
  const [usuarioAEditar, setUsuarioAEditar] = useState(null);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState("");
  const [errorAccion, setErrorAccion] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [rolFiltro, setRolFiltro] = useState("");

  const usuariosFiltrados = filtrarUsuariosAdmin(usuarios, { busqueda, rol: rolFiltro });

  const handleAbrirCrear = () => {
    setUsuarioAEditar(null);
    setErrorGlobal("");
    setMostrarModalForm(true);
  };

  const handleAbrirEditar = (u) => {
    setUsuarioAEditar(u);
    setErrorGlobal("");
    setMostrarModalForm(true);
  };

  const handleCerrarModal = () => {
    setMostrarModalForm(false);
    setUsuarioAEditar(null);
    setErrorGlobal("");
  };

  const handleGuardar = async (datosUsuario) => {
    try {
      if (usuarioAEditar) await actualizar(usuarioAEditar.id, datosUsuario);
      else await crear(datosUsuario);
      handleCerrarModal();
    } catch (e) {
      setErrorGlobal(e.message);
    }
  };

  const confirmarEliminarUsuario = async () => {
    if (!usuarioAEliminar) return;
    setEliminando(true);
    try {
      await desactivar(usuarioAEliminar.id);
      setErrorAccion("");
      setUsuarioAEliminar(null);
    } catch (e) {
      setErrorAccion(e.message);
    } finally {
      setEliminando(false);
    }
  };

  const handleActivar = async (u) => {
    try {
      await activar(u.id);
      setErrorAccion("");
    } catch (e) {
      setErrorAccion(e.message);
    }
  };

  return (
    <PlantillaAdmin>
      <section className="encabezado-pagina">
        <h2>Gestión de Usuarios</h2>
        <Boton className="btn-crear-producto" alHacerClick={handleAbrirCrear} texto="+ Agregar Usuario" />
      </section>

      {error && <Alert variant="danger">{error}</Alert>}
      {errorAccion && (
        <Alert variant="danger" dismissible onClose={() => setErrorAccion("")}>{errorAccion}</Alert>
      )}

      <article className="panel-card">
        <div className="panel-card-header d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="flex-grow-1" style={{ maxWidth: "360px" }}>
            <input
              type="search"
              className="form-control"
              placeholder="Buscar por RUN, nombre o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <Form.Select
            aria-label="Filtrar por rol"
            value={rolFiltro}
            onChange={(e) => setRolFiltro(e.target.value)}
            style={{ maxWidth: "220px" }}
          >
            <option value="">Todos los roles ({usuarios.length})</option>
            <option value="Administrador">Administrador</option>
            <option value="Vendedor">Vendedor</option>
            <option value="Cliente">Cliente</option>
          </Form.Select>
        </div>

        {cargando && usuarios.length === 0 ? (
          <p className="mensaje-vacio">Cargando usuarios...</p>
        ) : (
          <TablaUsuarios
            key={`${rolFiltro}-${busqueda}`}
            usuarios={usuariosFiltrados}
            onEditar={handleAbrirEditar}
            onEliminar={(u) => setUsuarioAEliminar(u)}
            onActivar={handleActivar}
          />
        )}
      </article>

      <ModalFormularioUsuario
        show={mostrarModalForm}
        onHide={handleCerrarModal}
        usuarioAEditar={usuarioAEditar}
        onSubmit={handleGuardar}
        errorGlobal={errorGlobal}
      />

      <ModalConfirmacion
        show={Boolean(usuarioAEliminar)}
        onHide={() => setUsuarioAEliminar(null)}
        onConfirmar={confirmarEliminarUsuario}
        titulo="Desactivar usuario"
        textoConfirmar="Desactivar"
        textoCargando="Desactivando..."
        cargando={eliminando}
      >
        {usuarioAEliminar && (
          <p>
            ¿Seguro que deseas desactivar a{" "}
            <strong>{usuarioAEliminar.nombres} {usuarioAEliminar.apellidos}</strong>{" "}
            (RUN {usuarioAEliminar.run})? Se cerrarán sus sesiones activas y podrás reactivarlo más adelante.
          </p>
        )}
      </ModalConfirmacion>
    </PlantillaAdmin>
  );
}

export default AdminUsuarios;