import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Comprobante from "../components/organisms/Comprobante";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { obtenerPedidoApi } from "../services/pedidoApiService";
import { obtenerMensajeError } from "../services/authService";

export default function ComprobantePedido() {
    const { id } = useParams();
    const [pedido, setPedido] = useState(null);
    const [error, setError] = useState("");

    useTituloPagina("Comprobante");

    useEffect(() => {
        let activo = true;
        setPedido(null);
        setError("");
        obtenerPedidoApi(id)
            .then((p) => { if (activo) setPedido(p); })
            .catch((e) => { if (activo) setError(obtenerMensajeError(e)); });
        return () => { activo = false; };
    }, [id]);

    return (
        <PlantillaPublica>
            <section className="resultado-compra">
                <h2>Comprobante de compra</h2>
                {error && <Alert variant="danger" role="alert">{error}</Alert>}
                {!pedido && !error && <p>Cargando comprobante...</p>}
                {pedido && <Comprobante pedido={pedido} />}
                <div className="resultado-compra-acciones no-imprimir">
                    <Link to="/mis-pedidos" className="boton-carrito boton-carrito-primario">Volver a mis pedidos</Link>
                </div>
            </section>
        </PlantillaPublica>
    );
}