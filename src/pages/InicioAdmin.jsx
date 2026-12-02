import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "react-bootstrap";
import Boton from "../components/atoms/Boton";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useSesion } from "../context/SesionContext";
import { obtenerStockCriticoApi } from "../services/reporteApiService";

function InicioAdmin() {
    const navigate = useNavigate();
    const { usuario } = useSesion();
    const esAdmin = usuario?.rol === "Administrador";
    const [critico, setCritico] = useState(null);

    useTituloPagina('Panel de Administración')

    useEffect(() => {
        let activo = true;
        obtenerStockCriticoApi(5)
            .then((datos) => { if (activo) setCritico(datos); })
            .catch(() => { if (activo) setCritico(null); });
        return () => { activo = false; };
    }, []);

    return (
        <PlantillaAdmin>
            <div className="admin-main">
                <div className="admin-header">
                    <h1>Panel de Administración</h1>
                </div>

                {critico && critico.productos.length > 0 && (
                    <Alert variant="warning">
                        <strong>Stock crítico:</strong> {critico.productos.length} producto(s) con {critico.umbral} unidades o menos.{" "}
                        <Alert.Link onClick={() => navigate(esAdmin ? "/admin/reportes" : "/admin/productos")}>
                            Ver detalle
                        </Alert.Link>
                    </Alert>
                )}

                <div className="admin-content">
                    {esAdmin && (
                        <div className="admin-mitad-superior">
                            <div className="admin-section">
                                <h2>Gestión de Usuarios</h2>
                                <div className="admin-actions">
                                    <Boton className="btn-enlace" texto="Ir a Gestionar Usuarios" alHacerClick={() => navigate("/admin/usuarios")} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="admin-mitad-inferior">
                        <div className="admin-section">
                            <h2>Gestión de Productos</h2>
                            <div className="admin-actions">
                                <Boton className="btn-enlace" texto="Ir a Gestionar Productos" alHacerClick={() => navigate("/admin/productos")} />
                            </div>
                        </div>
                    </div>

                    <div className="admin-section">
                        <h2>Gestión de Pedidos</h2>
                        <div className="admin-actions">
                            <Boton className="btn-enlace" texto="Ir a Gestionar Pedidos" alHacerClick={() => navigate("/admin/pedidos")} />
                        </div>
                    </div>

                    {esAdmin && (
                        <div className="admin-section">
                            <h2>Reportes</h2>
                            <div className="admin-actions">
                                <Boton className="btn-enlace" texto="Ir a Reportes" alHacerClick={() => navigate("/admin/reportes")} />
                            </div>
                        </div>
                    )}
                </div>

                <div className="admin-footer">
                    <p>Panel interno — Sonido Vivo</p>
                </div>
            </div>
        </PlantillaAdmin>
    );
}

export default InicioAdmin;