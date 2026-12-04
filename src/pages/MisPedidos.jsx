import PlantillaPublica from "../components/templates/PlantillaPublica";
import ListaPedidos from "../components/organisms/ListaPedidos";
import ModalConfirmacion from "../components/organisms/ModalConfirmacion";
import { usePedidos } from "../context/PedidoContext";
import { useSesion } from "../context/SesionContext";
import { useProductos } from "../context/ProductContext";
import { useTituloPagina } from "../hooks/useTituloPagina";
import AvisoInicioSesion from "../components/molecules/AvisoInicioSesion";
import { useEffect, useState } from "react";
import { Alert } from "react-bootstrap";

export default function MisPedidos() {
    const { pedidos, cargado, error, recargar, cancelarPedido } = usePedidos();
    const { usuario } = useSesion();
    const { recargarProducto } = useProductos();
    const [cancelandoId, setCancelandoId] = useState(null);
    const [pedidoACancelar, setPedidoACancelar] = useState(null);
    const [errorAccion, setErrorAccion] = useState("");
    const usuarioId = usuario?.id

    useTituloPagina("Mis pedidos");

    useEffect(() => { if (usuarioId) recargar(); }, [usuarioId, recargar]);

    const confirmarCancelacion = async () => {
        if(!pedidoACancelar) return;
        setCancelandoId(pedidoACancelar.id);
        try {
            await cancelarPedido(pedidoACancelar.id);
            await recargarProducto();
            setErrorAccion("");
            setPedidoACancelar(null);
        } catch (e) {
            setErrorAccion(e.message);
            setPedidoACancelar(null);
        } finally {
            setCancelandoId(null);
        }
    };

    if (!usuario) {
        return (
            <PlantillaPublica>
                <AvisoInicioSesion titulo="Mis pedidos" mensaje="Inicia sesión para ver tus pedidos." />
            </PlantillaPublica>
        );
    }


    const propios = pedidos.filter((p) => p.usuarioId === usuario.id).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    return (
        <PlantillaPublica>
            <section className="mis-pedidos">
                <h2>Mis pedidos</h2>
                {error && <Alert variant="danger">{error}</Alert>}
                {errorAccion && (
                    <Alert variant="danger" dismissible onClose={() => setErrorAccion("")}>
                        {errorAccion}
                    </Alert>
                )}
                {!cargado && !error && <p>Cargando pedidos...</p>}
                {cargado && !error && <ListaPedidos pedidos={propios} cancelandoId={cancelandoId}
                    alCancelar={(pedido) => setPedidoACancelar(pedido)} />}
            </section>
            <ModalConfirmacion
                show={Boolean(pedidoACancelar)}
                onHide={() => setPedidoACancelar(null)}
                onConfirmar={confirmarCancelacion}
                titulo="Cancelar pedido"
                textoConfirmar="Sí, cancelar pedido"
                textoCargando="Cancelando..."
                cargando={Boolean(cancelandoId)}
            >
                {pedidoACancelar && (
                    <p>
                        ¿Seguro que deseas cancelar el pedido <strong>#{pedidoACancelar.id}</strong>?
                        El stock de los productos volverá a estar disponible.
                    </p>
                )}
            </ModalConfirmacion>
        </PlantillaPublica>
    );
}