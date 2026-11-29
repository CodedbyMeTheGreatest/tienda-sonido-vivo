import { useEffect, useState } from "react";
import { Alert, Form, Modal, Table } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import ResumenCompra from "../components/organisms/ResumenCompra";
import EstadoPedido from "../components/molecules/EstadoPedido";
import Boton from "../components/atoms/Boton";
import Precio from "../components/atoms/Precio";
import { usePedidos } from "../context/PedidoContext";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { ESTADOS_PEDIDO } from "../utils/pedidos";

function nombreCliente(p) {
    return p.clienteNombre ?? `Cliente #${p.usuarioId}`;
}

function AdminPedidos() {
    useTituloPagina("Administración de Pedidos");

    const { pedidos, cargado, error, recargar, cambiarEstado } = usePedidos();
    const [filtro, setFiltro] = useState("");
    const [detalleId, setDetalleId] = useState(null);
    const [errorAccion, setErrorAccion] = useState("");
    const [actualizandoId, setActualizandoId] = useState(null);

    useEffect(() => { recargar(); }, [recargar]);

    const visibles = pedidos
        .filter((p) => !filtro || p.estado === filtro)
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    const pedidoDetalle = pedidos.find((p) => p.id === detalleId) ?? null;

    const handleEstado = async (pedido, nuevoEstado) => {
        if (nuevoEstado === pedido.estado) return;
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

    return (
        <PlantillaAdmin>
            <section className="encabezado-pagina">
                <h2>Gestión de Pedidos</h2>
                <Form.Select
                    aria-label="Filtrar por estado"
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value)}
                    style={{ maxWidth: "240px" }}
                >
                    <option value="">Todos los estados</option>
                    {ESTADOS_PEDIDO.map((estado) => (
                        <option key={estado} value={estado}>{estado}</option>
                    ))}
                </Form.Select>
            </section>

            {error && <Alert variant="danger">{error}</Alert>}
            {errorAccion && (
                <Alert variant="danger" dismissible onClose={() => setErrorAccion("")}>{errorAccion}</Alert>
            )}

            {!cargado && !error && <p>Cargando pedidos...</p>}

            {cargado && !error && visibles.length === 0 && (
                <div className="mensaje-vacio">No hay pedidos para mostrar.</div>
            )}

            {cargado && !error && visibles.length > 0 && (
                <section className="contenedor-tabla-paginada" aria-label="Listado de pedidos">
                    <Table striped bordered hover responsive>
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
                            {visibles.map((p) => (
                                <tr key={p.id}>
                                    <td><code>{p.numero}</code></td>
                                    <td>{new Date(p.fecha).toLocaleString("es-CL")}</td>
                                    <td>{nombreCliente(p)}</td>
                                    <td>
                                        {p.entrega.tipo}
                                        {p.entrega.direccion && (
                                            <div className="detalle-subtexto">{p.entrega.direccion}</div>
                                        )}
                                    </td>
                                    <td><Precio precio={p.total} /></td>
                                    <td>
                                        <Form.Select
                                            size="sm"
                                            aria-label={`Estado del pedido ${p.numero}`}
                                            value={p.estado}
                                            disabled={actualizandoId === p.id}
                                            onChange={(e) => handleEstado(p, e.target.value)}
                                        >
                                            {ESTADOS_PEDIDO.map((estado) => (
                                                <option key={estado} value={estado}>{estado}</option>
                                            ))}
                                        </Form.Select>
                                    </td>
                                    <td>
                                        <div className="acciones-tabla">
                                            <Boton className="btn-editar" alHacerClick={() => setDetalleId(p.id)} texto="Ver detalle" />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </section>
            )}

            <Modal show={Boolean(pedidoDetalle)} onHide={() => setDetalleId(null)} centered size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Pedido {pedidoDetalle?.numero}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {pedidoDetalle && (
                        <>
                            <p>
                                <strong>Cliente:</strong> {nombreCliente(pedidoDetalle)} ·{" "}
                                {new Date(pedidoDetalle.fecha).toLocaleString("es-CL")}
                            </p>
                            <p>
                                <strong>Entrega:</strong> {pedidoDetalle.entrega.tipo}
                                {pedidoDetalle.entrega.direccion && ` — ${pedidoDetalle.entrega.direccion}`}
                            </p>
                            <EstadoPedido estado={pedidoDetalle.estado} />
                            <ResumenCompra lineas={pedidoDetalle.items} total={pedidoDetalle.total} />
                        </>
                    )}
                </Modal.Body>
            </Modal>
        </PlantillaAdmin>
    );
}

export default AdminPedidos;
