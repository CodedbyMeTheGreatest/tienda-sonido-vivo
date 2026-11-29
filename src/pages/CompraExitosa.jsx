import { Link, Navigate, useParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import ResumenCompra from "../components/organisms/ResumenCompra";
import { useTituloPagina } from "../hooks/useTituloPagina";
import AnimacionExito from "../components/molecules/AnimacionExito";
import { useEffect, useState } from "react";
import { obtenerPedidoApi } from "../services/pedidoApiService";

export default function CompraExitosa() {
    const { id } = useParams();
    const [pedido, setPedido] = useState(null);
    const [fallo, setFallo] = useState(false);

    useTituloPagina("Compra exitosa");

    useEffect(() => {
        let activo = true;
        obtenerPedidoApi(id)
            .then((p) => { if (activo) setPedido(p); })
            .catch(() => { if (activo) setFallo(true); });
        return () => { activo = false; };
    }, [id]);

    if (fallo) return <Navigate to="/mis-pedidos" replace />;
    if (!pedido) {
        return <PlantillaPublica><p className="text-center my-5">Cargando tu pedido...</p></PlantillaPublica>;
    }

    return (
        <PlantillaPublica>
            <section className="resultado-compra">
                <AnimacionExito />
                <h2>¡Compra exitosa!</h2>
                <p>Tu pedido <strong>{pedido.id}</strong> está {pedido.estado.toLowerCase()}.</p>
                <p>
                    Entrega: {pedido.entrega.tipo}
                    {pedido.entrega.direccion && ` — ${pedido.entrega.direccion}`}
                </p>
                <ResumenCompra lineas={pedido.items} total={pedido.total} />
                <div className="resultado-compra-acciones">
                    <Link to="/mis-pedidos" className="boton-carrito boton-carrito-primario">Ver mis pedidos</Link>
                    <Link to="/catalogo" className="boton-carrito boton-carrito-secundario">Seguir comprando</Link>
                </div>
            </section>
        </PlantillaPublica>
    );
}