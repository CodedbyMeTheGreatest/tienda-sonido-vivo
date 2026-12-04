import { ESTADOS_PEDIDO, META_ESTADOS } from "../../utils/pedidos";

function EstadoPedido(props) {
    const meta = META_ESTADOS[props.estado] ?? {};

    if (props.estado === "Cancelado") {
        return (
            <div className="estado-pedido" aria-label="Estado: Cancelado">
                <span className="estado-paso estado-paso-activo btn-estado-red">
                    Cancelado
                </span>
            </div>
        );
    }

    const pasosFlujo = ESTADOS_PEDIDO.filter((e) => e !== "Cancelado");
    const indice = pasosFlujo.indexOf(props.estado);

    return (
        <ol className="estado-pedido" aria-label={`Estado: ${props.estado}`}>
            {pasosFlujo.map((estado, i) => (
                <li
                    key={estado}
                    className={
                        i <= indice
                            ? `estado-paso estado-paso-activo estado-paso-${meta.color}`
                            : "estado-paso"
                    }
                >
                    {estado}
                </li>
            ))}
        </ol>
    );
}

export default EstadoPedido;