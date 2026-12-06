import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TarjetaKpi from "../components/molecules/TarjetaKpi";
import TarjetaAccesoAdmin from "../components/molecules/TarjetaAccesoAdmin";
import TablaStockCritico from "../components/organisms/TablaStockCritico";
import ResumenPedidosActivos from "../components/organisms/ResumenPedidosActivos";
import ModalStockProducto from "../components/organisms/ModalStockProducto";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { useSesion } from "../context/SesionContext";
import { useProductos } from "../context/ProductContext";
import { usePedidos } from "../context/PedidoContext";
import { obtenerStockCriticoApi } from "../services/reporteApiService";
import { obtenerMensajeError } from "../services/authService";
import { resumirPedidosOperativos, obtenerModulosAdmin } from "../utils/adminResumenUtils";

function InicioAdmin() {
    useTituloPagina("Panel de Administración");

    const navigate = useNavigate();
    const { usuario } = useSesion();
    const { productos, actualizarStock } = useProductos();
    const { pedidos, cargado: pedidosCargados, recargar: recargarPedidos } = usePedidos();

    const esAdmin = usuario?.rol === "Administrador";

    const [umbral, setUmbral] = useState(5);
    const [recargaStock, setRecargaStock] = useState(0);
    const [critico, setCritico] = useState({ umbral: 5, productos: [] });
    const [cargandoStock, setCargandoStock] = useState(true);
    const [errorStock, setErrorStock] = useState("");

    const [productoStock, setProductoStock] = useState(null);
    const [errorModalStock, setErrorModalStock] = useState("");

    useEffect(() => {
        if (!pedidosCargados) {
            recargarPedidos();
        }
    }, [pedidosCargados, recargarPedidos]);

    useEffect(() => {
        let activo = true;
        setCargandoStock(true);
        setErrorStock("");

        obtenerStockCriticoApi(umbral)
            .then((datos) => {
                if (activo && datos) setCritico(datos);
            })
            .catch((e) => {
                if (activo) setErrorStock(obtenerMensajeError(e));
            })
            .finally(() => {
                if (activo) setCargandoStock(false);
            });

        return () => {
            activo = false;
        };
    }, [umbral, recargaStock]);

    const handleAbrirStock = (producto) => {
        setErrorModalStock("");
        setProductoStock(producto);
    };

    const handleCerrarStock = () => {
        setProductoStock(null);
        setErrorModalStock("");
    };

    const handleGuardarStock = async (nuevoStock) => {
        try {
            await actualizarStock(productoStock.id, nuevoStock);
            handleCerrarStock();
            setRecargaStock((prev) => prev + 1);
        } catch (e) {
            setErrorModalStock(e.message);
        }
    };

    const resumenPedidos = resumirPedidosOperativos(pedidos);
    const modulos = obtenerModulosAdmin(esAdmin);

    return (
        <PlantillaAdmin>
            <section className="encabezado-pagina encabezado-centrado">
                <div>
                    <h2>{esAdmin ? "Panel de Administración" : "Panel de Operaciones"}</h2>
                    <p className="text-muted mb-0 mt-1">
                        Bienvenido, <strong>{usuario?.nombres}</strong> — Rol: {usuario?.rol}
                    </p>
                </div>
            </section>

            {errorStock && <Alert variant="danger">{errorStock}</Alert>}

            <div className="row g-3 mb-4">
                <TarjetaKpi
                    titulo="Alertas de stock crítico"
                    valor={critico.productos.length}
                    detalle={`Con ${umbral} unidades o menos`}
                    acento="rojo"
                    colClass="col-12 col-md-4"
                />
                <TarjetaKpi
                    titulo="Pedidos por gestionar"
                    valor={resumenPedidos.pendientesGestion.length}
                    detalle={`${resumenPedidos.cantidadEnPreparacion} en preparación · ${resumenPedidos.cantidadDespachados} despachados`}
                    acento="ambar"
                    colClass="col-12 col-md-4"
                />
                <TarjetaKpi
                    titulo="Productos en catálogo"
                    valor={productos.length}
                    detalle="Referencias registradas"
                    acento="azul"
                    colClass="col-12 col-md-4"
                />
            </div>

            <div className="row g-4 mb-4">
                <div className="col-12 col-lg-7">
                    <TablaStockCritico
                        productos={critico.productos}
                        umbral={umbral}
                        cargando={cargandoStock}
                        onCambiarUmbral={setUmbral}
                        onEditarStock={handleAbrirStock}
                    />
                </div>
                <div className="col-12 col-lg-5">
                    <ResumenPedidosActivos
                        pedidos={resumenPedidos.pendientesGestion}
                        cargando={!pedidosCargados}
                        onVerTodos={() => navigate("/admin/pedidos")}
                    />
                </div>
            </div>

            <section className="mb-3">
                <h3 className="panel-card-titulo mb-3">Accesos directos del sistema</h3>
                <div className="row g-3">
                    {modulos.map((mod) => (
                        <TarjetaAccesoAdmin
                            key={mod.ruta}
                            titulo={mod.titulo}
                            descripcion={mod.descripcion}
                            textoBoton={mod.textoBoton}
                            alHacerClick={() => navigate(mod.ruta)}
                        />
                    ))}
                </div>
            </section>

            <ModalStockProducto
                show={Boolean(productoStock)}
                producto={productoStock}
                onHide={handleCerrarStock}
                onGuardar={handleGuardarStock}
                errorGlobal={errorModalStock}
            />

            <div className="admin-footer mt-4">
                <p className="mb-0">Panel interno — Sonido Vivo</p>
            </div>
        </PlantillaAdmin>
    );
}

export default InicioAdmin;