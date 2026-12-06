import { useState } from "react";
import { Alert } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TablaProductos from "../components/organisms/TablaProductos";
import Boton from "../components/atoms/Boton";
import ModalConfirmacion from "../components/organisms/ModalConfirmacion";
import ModalFormularioProducto from "../components/organisms/ModalFormularioProducto";
import ModalStockProducto from "../components/organisms/ModalStockProducto";
import { useProductos } from "../context/ProductContext";
import { useSesion } from "../context/SesionContext";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { filtrarProductosAdmin, contarStockCritico } from "../utils/productoFiltroUtils";

const UMBRAL_CRITICO = 5;

function AdminProductos() {
  useTituloPagina("Administración de Productos");

  const { usuario } = useSesion();
  const { productos, cargando, error, crear, actualizar, actualizarStock, eliminar } = useProductos();

  const [mostrarModalForm, setMostrarModalForm] = useState(false);
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [productoAEliminar, setProductoAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [productoStock, setProductoStock] = useState(null);
  const [errorGlobal, setErrorGlobal] = useState("");
  const [errorAccion, setErrorAccion] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [soloCritico, setSoloCritico] = useState(false);

  const esAdmin = usuario?.rol === "Administrador";

  const productosFiltrados = filtrarProductosAdmin(productos, {
    busqueda,
    soloCritico,
    umbral: UMBRAL_CRITICO,
  });
  const totalCriticos = contarStockCritico(productos, UMBRAL_CRITICO);

  const handleAbrirCrear = () => {
    setProductoAEditar(null);
    setErrorGlobal("");
    setMostrarModalForm(true);
  };

  const handleAbrirEditar = (producto) => {
    setProductoAEditar(producto);
    setErrorGlobal("");
    setMostrarModalForm(true);
  };

  const handleCerrarModal = () => {
    setMostrarModalForm(false);
    setProductoAEditar(null);
    setErrorGlobal("");
  };

  const handleGuardar = async (datosProducto) => {
    try {
      if (productoAEditar) await actualizar(productoAEditar.id, datosProducto);
      else await crear(datosProducto);
      handleCerrarModal();
    } catch (e) {
      setErrorGlobal(e.message);
    }
  };

  const handleConfirmarEliminar = async () => {
    if (!productoAEliminar) return;
    setEliminando(true);
    try {
      await eliminar(productoAEliminar.id);
      setErrorAccion("");
      setProductoAEliminar(null);
    } catch (e) {
      setErrorAccion(e.message);
    } finally {
      setEliminando(false);
    }
  };

  const handleAbrirStock = (producto) => {
    setErrorGlobal("");
    setProductoStock(producto);
  };

  const handleCerrarStock = () => {
    setProductoStock(null);
    setErrorGlobal("");
  };

  const handleGuardarStock = async (stock) => {
    try {
      await actualizarStock(productoStock.id, stock);
      handleCerrarStock();
    } catch (e) {
      setErrorGlobal(e.message);
    }
  };

  return (
    <PlantillaAdmin>
      <section className={esAdmin ? "encabezado-pagina" : "encabezado-pagina encabezado-centrado"}>
        <h2>{esAdmin ? "Gestión de Productos" : "Gestión de Stock"}</h2>
        {esAdmin && (
          <Boton
            className="btn-crear-producto"
            alHacerClick={handleAbrirCrear}
            texto="+ Agregar Producto"
          />
        )}
      </section>

      {error && <Alert variant="danger">{error}</Alert>}
      {errorAccion && (
        <Alert variant="danger" dismissible onClose={() => setErrorAccion("")}>
          {errorAccion}
        </Alert>
      )}

      <article className="panel-card">
        <div className="panel-card-header d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="flex-grow-1" style={{ maxWidth: "360px" }}>
            <input
              type="search"
              className="form-control"
              placeholder="Buscar por código, nombre o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              className={!soloCritico ? "btn btn-sm btn-dark" : "btn btn-sm btn-outline-secondary"}
              onClick={() => setSoloCritico(false)}
            >
              Todos ({productos.length})
            </button>
            <button
              type="button"
              className={soloCritico ? "btn btn-sm btn-danger" : "btn btn-sm btn-outline-danger"}
              onClick={() => setSoloCritico(true)}
            >
              Stock crítico ≤ {UMBRAL_CRITICO} ({totalCriticos})
            </button>
          </div>
        </div>

        {cargando && productos.length === 0 ? (
          <p className="mensaje-vacio">Cargando productos...</p>
        ) : (
          <TablaProductos
            key={`${soloCritico}-${busqueda}`}
            productos={productosFiltrados}
            soloStock={!esAdmin}
            onEditar={esAdmin ? handleAbrirEditar : handleAbrirStock}
            onEliminar={esAdmin ? (p) => setProductoAEliminar(p) : null}
          />
        )}
      </article>

      {esAdmin && (
        <ModalFormularioProducto
          show={mostrarModalForm}
          onHide={handleCerrarModal}
          productoAEditar={productoAEditar}
          onSubmit={handleGuardar}
          errorGlobal={errorGlobal}
        />
      )}

      <ModalStockProducto
        show={Boolean(productoStock)}
        producto={productoStock}
        onHide={handleCerrarStock}
        onGuardar={handleGuardarStock}
        errorGlobal={errorGlobal}
      />

      <ModalConfirmacion
        show={Boolean(productoAEliminar)}
        onHide={() => setProductoAEliminar(null)}
        onConfirmar={handleConfirmarEliminar}
        titulo="Confirmar Eliminación"
        textoConfirmar="Sí, eliminar"
        textoCargando="Eliminando..."
        cargando={eliminando}
        size="sm"
      >
        ¿Estás seguro de que deseas eliminar el producto{" "}
        <strong>{productoAEliminar?.nombre}</strong>?
      </ModalConfirmacion>
    </PlantillaAdmin>
  );
}

export default AdminProductos;