import PlantillaPublica from "../components/templates/PlantillaPublica";
import ListaPedidos from "../components/organisms/ListaPedidos";
import { usePedidos } from "../context/PedidoContext";
import { useSesion } from "../context/SesionContext";
import { useTituloPagina } from "../hooks/useTituloPagina";
import AvisoInicioSesion from "../components/molecules/AvisoInicioSesion";
import { useEffect } from "react";
import { Alert } from "react-bootstrap";

export default function MisPedidos() {
    const { pedidos, cargado, error, recargar } = usePedidos();
    const { usuario } = useSesion();
    const usuarioId = usuario?.id

    useTituloPagina("Mis pedidos");

    useEffect(() => { if (usuarioId) recargar(); }, [usuarioId, recargar]);

    if(!usuario) {
        return (
        <PlantillaPublica>
            <AvisoInicioSesion titulo="Mis pedidos" mensaje="Inicia sesión para ver tus pedidos." />
        </PlantillaPublica>
        );
    }

    const propios = pedidos.filter((p) => p.usuarioId === usuario.id).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    return (
        <PlantillaPublica>
            <section className="mis-pedidos">
                <h2>Mis pedidos</h2>
                {error && <Alert variant="danger">{error}</Alert>}
                {!cargado && !error && <p>Cargando pedidos...</p>}
                {cargado && !error && <ListaPedidos pedidos={propios} />}
            </section>
        </PlantillaPublica>
    );
}