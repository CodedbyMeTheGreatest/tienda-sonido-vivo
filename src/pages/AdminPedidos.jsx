import { useEffect, useState } from "react";
import { Alert, Form, Modal } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TablaPedidos from "../components/organisms/TablaPedidos";
import ResumenCompra from "../components/organisms/ResumenCompra";
import EstadoPedido from "../components/molecules/EstadoPedido";
import { usePedidos } from "../context/PedidoContext";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { ESTADOS_PEDIDO, requiereSeguimiento } from "../utils/pedidos";
import { filtrarYOrdenarPedidos } from "../utils/adminFiltrosUtils";
import { Link } from "react-router-dom";
import ModalSeguimiento from "../components/organisms/ModalSeguimiento";
import SeguimientoPedido from "../components/molecules/SeguimientoPedido";

function AdminPedidos() {
  useTituloPagina("Administración de Pedidos");

  const { pedidos, cargado, error, recargar, cambiarEstado } = usePedidos();
  const [filtroEstado, setFiltroEstado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [detalleId, setDetalleId] = useState(null);
  const [errorAccion, setErrorAccion] = useState("");
  const [actualizandoId, setActualizandoId] = useState(null);
  const [pedidoADespachar, setPedidoADespachar] = useState(null);
  const [errorDespacho, setErrorDespacho] = useState("");

  useEffect(() => { recargar(); }, [recargar]);

  const visibles = filtrarYOrdenarPedidos(pedidos, { estado: filtroEstado, busqueda });
  const pedidoDetalle = pedidos.find((p) => p.id === detalleId) ?? null;

  const handleEstado = async (pedido, nuevoEstado) => {
    if (nuevoEstado === pedido.estado) return;
    if (requiereSeguimiento(pedido, nuevoEstado)) {
      setErrorDespacho("");
      setPedidoADespachar(pedido);
      return;
    }
    setActualizandoId(pedido.id);
    try {
      await cambiarEstado(pedido.id, nuevoEstado);
      setErrorAccion("");
    } catch (e) {
      setErrorAccion(e.message);
    } finally {
      setActualizandoId(null);
    }
  };

  const confirmarDespacho = async (seguimiento) => {
  setActualizandoId(pedidoADespachar.id);
  try {
    await cambiarEstado(pedidoADespachar.id, "Despachado", seguimiento);
    setPedidoADespachar(null);
    setErrorAccion("");
  } catch (e) {
    setErrorDespacho(e.message);
  } finally {
    setActualizandoId(null);
  }
};

  return (
    <PlantillaAdmin>
      <section className="encabezado-pagina encabezado-centrado">
        <h2>Gestión de Pedidos</h2>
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
              placeholder="Buscar por N° pedido, cliente o entrega..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <Form.Select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            style={{ maxWidth: "240px" }}
          >
            <option value="">Todos los estados ({pedidos.length})</option>
            {ESTADOS_PEDIDO.map((estado) => (
              <option key={estado} value={estado}>{estado}</option>
            ))}
          </Form.Select>
        </div>

        {!cargado && !error ? (
          <p className="mensaje-vacio">Cargando pedidos...</p>
        ) : (
          <TablaPedidos
            key={`${filtroEstado}-${busqueda}`}
            pedidos={visibles}
            actualizandoId={actualizandoId}
            onAvanzarEstado={handleEstado}
            onVerDetalle={setDetalleId}
          />
        )}
      </article>

      <Modal show={Boolean(pedidoDetalle)} onHide={() => setDetalleId(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Pedido {pedidoDetalle?.numero}</Modal.Title>
        </Modal.Header>
<Modal.Body>
          {pedidoDetalle && (
            <>
              <p>
                <strong>Cliente:</strong> {pedidoDetalle.clienteNombre ?? `Cliente #${pedidoDetalle.usuarioId}`} ·{" "}
                {new Date(pedidoDetalle.fecha).toLocaleString("es-CL")}
              </p>
              <p>
                <strong>Entrega:</strong> {pedidoDetalle.entrega.tipo}
                {pedidoDetalle.entrega.direccion && ` — ${pedidoDetalle.entrega.direccion}`}
                {pedidoDetalle.entrega.puntoRetiro &&
                  ` — ${pedidoDetalle.entrega.puntoRetiro.nombre} (${pedidoDetalle.entrega.puntoRetiro.direccion})`}
              </p>
              <EstadoPedido estado={pedidoDetalle.estado} />
              {pedidoDetalle.seguimiento && <SeguimientoPedido pedido={pedidoDetalle} />}
              <ResumenCompra lineas={pedidoDetalle.items} total={pedidoDetalle.total} />
              <Link to={`/comprobante/${pedidoDetalle.id}`} className="boton-carrito boton-carrito-secundario">
                Ver comprobante
              </Link>
            </>
          )}
        </Modal.Body>
      </Modal>
      <ModalSeguimiento
        show={Boolean(pedidoADespachar)}
        onHide={() => setPedidoADespachar(null)}
        pedido={pedidoADespachar}
        cargando={Boolean(pedidoADespachar) && actualizandoId === pedidoADespachar.id}
        errorGlobal={errorDespacho}
        onConfirmar={confirmarDespacho}
      />
    </PlantillaAdmin>
  );
}

export default AdminPedidos;
