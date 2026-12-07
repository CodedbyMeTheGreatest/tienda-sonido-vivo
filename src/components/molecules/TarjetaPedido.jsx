import Boton from "../atoms/Boton";
import Precio from "../atoms/Precio";
import EstadoPedido from "./EstadoPedido";
import { useSesion } from "../../context/SesionContext";
import { puedeCancelarPedido } from "../../utils/pedidos";
import { Link } from "react-router-dom";
import SeguimientoPedido from "./SeguimientoPedido";

function TarjetaPedido(props) {
    const { pedido, cancelando, alCancelar } = props;
    const { usuario } = useSesion();
    const mostrarCancelar = Boolean(alCancelar) && puedeCancelarPedido(pedido, usuario);
    const fecha = new Date(pedido.fecha).toLocaleDateString("es-CL");
    const detalle = pedido.items.map((i) => `${i.cantidad} × ${i.nombre}`).join(", ");

    return (
        <li className="carrito-item">
            <div className="carrito-item-info">
                <h3 className="carrito-item-nombre">{pedido.numero} · {fecha}</h3>
                <p className="carrito-item-precio-unitario">{pedido.entrega.tipo}</p>
                <SeguimientoPedido pedido={pedido} />
                <p className="pedido-detalle">{detalle}</p>
                <div className="pedido-acciones">
                    <Link to={`/comprobante/${pedido.id}`}
                        className="boton-carrito boton-carrito-secundario boton-carrito-chico">
                        Ver comprobante
                    </Link>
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
                <p className="carrito-item-precio-unitario">
                    {pedido.entrega.tipo}
                    {pedido.entrega.puntoRetiro && ` — ${pedido.entrega.puntoRetiro.nombre}`}
                </p>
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