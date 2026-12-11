import { Link } from "react-router-dom";
import Boton from "../atoms/Boton";
import EstadoPedido from "../molecules/EstadoPedido";
import ResumenCompra from "./ResumenCompra";
import { ENTREGA_DESPACHO } from "../../utils/pedidos";
import HistorialPedido from "../molecules/HistorialPedido";
import SeguimientoPedido from "../molecules/SeguimientoPedido";

function Comprobante({ pedido, mostrarImprimir = true }) {
    const fecha = new Date(pedido.fecha).toLocaleString("es-CL", { dateStyle: "long", timeStyle: "short" });
    const esDespacho = pedido.entrega.tipo === ENTREGA_DESPACHO;

    return (
        <article className="comprobante" aria-labelledby="comprobante-titulo">
            <div className="comprobante-encabezado">
                <h3 id="comprobante-titulo">Comprobante {pedido.numero}</h3>
                <p>Sonido Vivo · {fecha}</p>
                <EstadoPedido estado={pedido.estado} />
            </div>

            <dl className="comprobante-datos">
                {pedido.clienteNombre && (
                    <>
                        <dt>Cliente</dt>
                        <dd>
                            {pedido.clienteNombre}
                            {pedido.clienteEmail && ` (${pedido.clienteEmail})`}
                        </dd>
                    </>
                )}
                <dt>Entrega</dt>
                    <dd>
                        {pedido.entrega.tipo}
                        {esDespacho && pedido.entrega.direccion && ` — ${pedido.entrega.direccion}`}
                        {!esDespacho && pedido.entrega.puntoRetiro && (
                            <>
                                {" — "}{pedido.entrega.puntoRetiro.nombre}, {pedido.entrega.puntoRetiro.direccion}{" · "}
                                <a className="no-imprimir" target="_blank" rel="noopener noreferrer"
                                href={`https://www.google.com/maps/dir/?api=1&destination=${pedido.entrega.puntoRetiro.latitud},${pedido.entrega.puntoRetiro.longitud}`}>
                                    Cómo llegar
                                </a>
                            </>
                        )}
                        {!esDespacho && !pedido.entrega.puntoRetiro && (
                            <> — <Link to="/ubicacion" className="no-imprimir">Ver cómo llegar</Link></>
                        )}
                    </dd>
            </dl>

            <SeguimientoPedido pedido={pedido} />
            <ResumenCompra lineas={pedido.items} total={pedido.total} />
            <HistorialPedido historial={pedido.historial} />    

            {mostrarImprimir && (
                <div className="comprobante-acciones no-imprimir">
                    <Boton
                        tipo="button"
                        className="boton-carrito boton-carrito-secundario"
                        texto="Imprimir o guardar como PDF"
                        alHacerClick={() => window.print()}
                    />
                </div>
            )}
        </article>
    );
}

export default Comprobante;