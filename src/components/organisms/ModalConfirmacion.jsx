import { Modal } from "react-bootstrap";
import Boton from "../atoms/Boton";

function ModalConfirmacion({
    show,
    onHide,
    onConfirmar,
    titulo = "Confirmar acción",
    textoConfirmar = "Confirmar",
    textoCargando = "Procesando...",
    textoCancelar = "Cancelar",
    claseConfirmar = "btn-confirmar-eliminar",
    cargando = false,
    size,
    children
}) {
    return (
        <Modal
            show={show}
            onHide={cargando ? undefined : onHide}
            backdrop={cargando ? "static" : true}
            keyboard={!cargando}
            centered
            size={size}
            className="modal-confirmacion"
        >
            <Modal.Header closeButton={!cargando}>
                <Modal.Title>{titulo}</Modal.Title>
            </Modal.Header>

            <Modal.Body>{children}</Modal.Body>

            <Modal.Footer className="acciones-modal">
                <Boton
                    tipo="button"
                    className="btn-cancelar"
                    alHacerClick={onHide}
                    texto={textoCancelar}
                    deshabilitado={cargando}
                />
                <Boton
                    tipo="button"
                    className={claseConfirmar}
                    alHacerClick={onConfirmar}
                    texto={cargando ? textoCargando : textoConfirmar}
                    deshabilitado={cargando}
                />
            </Modal.Footer>
        </Modal>
    );
}

export default ModalConfirmacion;