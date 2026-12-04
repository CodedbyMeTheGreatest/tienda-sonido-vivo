import { META_ESTADOS } from "../../utils/pedidos"
import Boton from "../atoms/Boton"

function BotonAvanzarEstado(props) {
    const meta = META_ESTADOS[props.estado] ?? {}
    const deshabilitado = !meta.siguienteAdmin || props.cargando;

    return (
        <Boton
            tipo='button'
            className={`btn-estado btn-estado-${meta.color}`}
            alHacerClick={() => meta.siguienteAdmin && props.alAvanzar(meta.siguienteAdmin)}
            deshabilitado={deshabilitado}
            texto={
                props.cargando ? 'Actualizando...' : meta.textoBotonAdmin
            }
        >
        </Boton >
    )
}
export default BotonAvanzarEstado;