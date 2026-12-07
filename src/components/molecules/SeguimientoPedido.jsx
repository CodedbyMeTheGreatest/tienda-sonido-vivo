import { ENTREGA_DESPACHO } from "../../utils/pedidos";

function SeguimientoPedido({ pedido }) {
    if (pedido.entrega.tipo !== ENTREGA_DESPACHO || pedido.estado === "Cancelado") return null;

    if (pedido.seguimiento) {
        return (
            <p className="seguimiento-pedido">
                Envío por <strong>{pedido.seguimiento.empresa}</strong> · Código de seguimiento:{" "}
                <strong>{pedido.seguimiento.codigo}</strong>
            </p>
        );
    }
    if (pedido.estado === "En preparación") {
        return (
            <p className="seguimiento-pedido">
                El código de seguimiento estará disponible cuando despachemos tu pedido.
            </p>
        );
    }
    return null;
}

export default SeguimientoPedido;