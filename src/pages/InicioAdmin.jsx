import { useNavigate } from "react-router-dom";
import Boton from "../components/atoms/Boton";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useSesion } from "../context/SesionContext";

function InicioAdmin() {
    const navigate = useNavigate();
    const { usuario } = useSesion();
    const esAdmin = usuario?.rol === "Administrador";

    useTituloPagina('Panel de Administración')

    return (
        <PlantillaAdmin>
            <div className="admin-main">
                <div className="admin-header">
                    <h1>Panel de Administración</h1>
                </div>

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
                        <Boton className="btn-enlace" texto="Ir a Gestionar Pedidos" 
                        alHacerClick={() => navigate("/admin/pedidos")} />
                    </div>
                </div>
            </div>
                


                <div className="admin-footer">
                    <p>Panel interno — Sonido Vivo</p>
                </div>
            </div>
        </PlantillaAdmin>
    );
}

export default InicioAdmin;