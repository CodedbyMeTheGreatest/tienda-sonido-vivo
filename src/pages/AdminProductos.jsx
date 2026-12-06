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

  const esAdmin = usuario?.rol === "Administrador";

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
      <section className="encabezado-pagina">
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

      {cargando && productos.length === 0 ? (
        <p>Cargando productos...</p>
      ) : (
        <TablaProductos
          productos={productos}
          soloStock={!esAdmin}
          onEditar={esAdmin ? handleAbrirEditar : handleAbrirStock}
          onEliminar={esAdmin ? (p) => setProductoAEliminar(p) : null}
        />
      )}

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