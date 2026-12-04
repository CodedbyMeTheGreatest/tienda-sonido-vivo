import Boton from "../atoms/Boton";
import Precio from "../atoms/Precio";
import EstadoPedido from "./EstadoPedido";
import { useSesion } from "../../context/SesionContext";
import { puedeCancelarPedido } from "../../utils/pedidos";

function TarjetaPedido(props) {
    const { pedido, cancelando, alCancelar } = props;
    const { usuario } = useSesion();
    const mostrarCancelar = Boolean(alCancelar) && puedeCancelarPedido(pedido, usuario);
    const fecha = new Date(pedido.fecha).toLocaleDateString("es-CL");
    const detalle = pedido.items.map((i) => `${i.cantidad} × ${i.nombre}`).join(", ");

    return (
        <li className="carrito-item">
            <div className="carrito-item-info">
                <h3 className="carrito-item-nombre">{pedido.id} · {fecha}</h3>
                <p className="carrito-item-precio-unitario">{pedido.entrega.tipo}</p>
                <p className="pedido-detalle">{detalle}</p>
                {mostrarCancelar && (
                    <Boton
                        tipo="button"
                        className="btn-estado btn-estado-red"
                        texto={cancelando ? "Cancelando..." : "Cancelar pedido"}
                        deshabilitado={cancelando}
                        alHacerClick={() => alCancelar(pedido)}
                    />
                )}
            </div>
            <div className="carrito-item-controles">
                <EstadoPedido estado={pedido.estado} />
                <div className="carrito-item-subtotal">
                    <Precio precio={pedido.total} />
                </div>
            </div>
        </li>
    );
}

export default TarjetaPedido;