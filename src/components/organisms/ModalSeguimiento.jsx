import { useState } from "react";
import { Modal } from "react-bootstrap";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { EMPRESAS_ENVIO } from "../../utils/pedidos";

const REGEX_CODIGO = /^[A-Za-z0-9-]{6,30}$/;
const VACIO = { empresa: "", codigo: "" };

function validar(nombre, valor) {
    if (nombre === "empresa") return valor ? "" : "Seleccione una empresa de envío.";
    if (nombre === "codigo")
        return REGEX_CODIGO.test(valor.trim()) ? "" : "Entre 6 y 30 caracteres (letras, números o guion).";
    return "";
}

function ModalSeguimiento({ show, onHide, pedido, cargando, errorGlobal, onConfirmar }) {
    const [valores, setValores] = useState(VACIO);
    const [errores, setErrores] = useState({});

    function alCambiar(e) {
        const nombre = e.target.name || e.target.id;
        const valor = e.target.value;
        setValores((prev) => ({ ...prev, [nombre]: valor }));
        setErrores((prev) => ({ ...prev, [nombre]: validar(nombre, valor) }));
    }

    function alEnviar(e) {
        e.preventDefault();
        const nuevos = { empresa: validar("empresa", valores.empresa), codigo: validar("codigo", valores.codigo) };
        setErrores(nuevos);
        if (nuevos.empresa || nuevos.codigo) return;
        onConfirmar({ empresa: valores.empresa, codigo: valores.codigo.trim() });
    }

    const campo = (id) => ({
        id, valor: valores[id], alCambiar, requerido: true,
        esInvalido: Boolean(errores[id]), mensajeError: errores[id],
    });

    return (
        <Modal show={show} onHide={onHide} centered
            onExited={() => { setValores(VACIO); setErrores({}); }}>
            <Modal.Header closeButton>
                <Modal.Title>Despachar pedido {pedido?.numero}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {errorGlobal && <div className="mensaje-error-global">{errorGlobal}</div>}
                <p>Indica la empresa de envío y el código de seguimiento que verá el cliente.</p>
                <form onSubmit={alEnviar} noValidate>
                    <CampoFormulario etiqueta="Empresa de envío" opciones={EMPRESAS_ENVIO}
                        placeholder="Seleccione una empresa" {...campo("empresa")} />
                    <CampoFormulario etiqueta="Código de seguimiento" tipo="text" {...campo("codigo")} />
                    <Boton tipo="submit" className="boton-carrito boton-carrito-primario boton-ancho" texto={cargando ? "Despachando..." : "Confirmar despacho"} deshabilitado={cargando} />
                </form>
            </Modal.Body>
        </Modal>
    );
}

export default ModalSeguimiento;