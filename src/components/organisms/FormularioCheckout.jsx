import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { ENTREGAS, ENTREGA_DESPACHO, ENTREGA_RETIRO} from "../../utils/pedidos";

function FormularioCheckout(props) {
    const { valores, errores, alCambiar, opcionesPuntos, errorPuntos } = props;

    const campo = (id) => ({
        id,
        valor: valores[id],
        alCambiar: props.alCambiar,
        requerido: true,
        esInvalido: Boolean(errores[id]),
        mensajeError: errores[id],
    });

    return (
        <form id="checkout" className="admin-form" onSubmit={props.alEnviar} noValidate>
            <CampoFormulario etiqueta="Forma de entrega" opciones={ENTREGAS} {...campo("tipoEntrega")} />
            {valores.tipoEntrega === ENTREGA_DESPACHO && (
                <CampoFormulario etiqueta="Dirección de despacho" tipo="text" {...campo("direccion")} />
            )}
            {valores.tipoEntrega === ENTREGA_RETIRO && (
                <>
                    <CampoFormulario
                        id="puntoRetiro"
                        etiqueta="Punto de retiro"
                        opciones={opcionesPuntos}
                        placeholder="Seleccione un punto de retiro"
                        valor={valores.puntoRetiro}
                        alCambiar={alCambiar}
                        requerido
                        esInvalido={Boolean(errores.puntoRetiro)}
                        mensajeError={errores.puntoRetiro}
                    />
                    {errorPuntos && <p className="mensaje-error">No pudimos cargar los puntos de retiro. Intenta con despacho a domicilio o recarga la página.</p>}
                </>
            )}
            <Boton tipo="submit" texto="Confirmar pedido" />
        </form>
    );
}

export default FormularioCheckout;