import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import { Alert } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { obtenerMensajeError } from "../services/authService";
import { obtenerReporteVentasApi, obtenerStockCriticoApi, obtenerCategoriasApi } from "../services/reporteApiService";
import { listarProductosApi } from "../services/productoApiService";

function fechaISO(dias) {
    const f = new Date();
    f.setDate(f.getDate() + dias);
    return f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0");
}

function clp(numero) {
    return "$" + Number(numero).toLocaleString("es-CL");
}

function TarjetaResumen(props) {
    return (
        <div className="col-12 col-md-4">
            <div className="card p-3 h-100">
                <small className="text-muted">{props.titulo}</small>
                <strong className="fs-4">{props.valor}</strong>
            </div>
        </div>
    );
}

function AdminReportes() {
    useTituloPagina("Reportes");

    const [desde, setDesde] = useState(fechaISO(-30));
    const [hasta, setHasta] = useState(fechaISO(0));
    const [umbral, setUmbral] = useState("5");
    const [consulta, setConsulta] = useState({ desde: fechaISO(-30), hasta: fechaISO(0), umbral: "5" });

    const [ventas, setVentas] = useState(null);
    const [critico, setCritico] = useState(null);
    const [categorias, setCategorias] = useState(null);
    const [productos, setProductos] = useState([]);
    const [categoriaSel, setCategoriaSel] = useState("");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;
        setCargando(true);
        setError("");
        Promise.all([
            obtenerReporteVentasApi(consulta.desde, consulta.hasta),
            obtenerStockCriticoApi(consulta.umbral),
            obtenerCategoriasApi(),
            listarProductosApi(),
        ])
            .then(([v, c, cats, prods]) => {
                if (!activo) return;
                setVentas(v);
                setCritico(c);
                setCategorias(cats);
                setProductos(prods);
            })
            .catch((e) => {
                if (activo) setError(obtenerMensajeError(e));
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => { activo = false; };
    }, [consulta]);

    const handleGenerar = (e) => {
        e.preventDefault();
        setConsulta({ desde, hasta, umbral });
    };

    return (
        <PlantillaAdmin>
            <section className="encabezado-pagina">
                <h2>Reportes</h2>
            </section>

            <form className="row g-2 align-items-end mb-4" onSubmit={handleGenerar}>
                <div className="col-6 col-md-3">
                    <label htmlFor="desde" className="form-label">Desde</label>
                    <input id="desde" type="date" className="form-control" value={desde} onChange={(e) => setDesde(e.target.value)} />
                </div>
                <div className="col-6 col-md-3">
                    <label htmlFor="hasta" className="form-label">Hasta</label>
                    <input id="hasta" type="date" className="form-control" value={hasta} onChange={(e) => setHasta(e.target.value)} />
                </div>
                <div className="col-6 col-md-3">
                    <label htmlFor="umbral" className="form-label">Stock crítico (hasta)</label>
                    <input id="umbral" type="number" min="0" className="form-control" value={umbral} onChange={(e) => setUmbral(e.target.value)} />
                </div>
                <div className="col-6 col-md-3">
                    <Boton tipo="submit" texto="Generar reporte" />
                </div>
            </form>

            {error && <Alert variant="danger">{error}</Alert>}
            {cargando && <p>Cargando reportes...</p>}

            {!cargando && ventas && (
                <>
                    <div className="row g-3 mb-4">
                        <TarjetaResumen titulo="Total vendido" valor={clp(ventas.totalVentas)} />
                        <TarjetaResumen titulo="Pedidos" valor={ventas.cantidadPedidos} />
                        <TarjetaResumen titulo="Unidades vendidas" valor={ventas.unidadesVendidas} />
                    </div>

                    <h4>Pedidos por estado</h4>
                    {ventas.porEstado.length === 0 ? <p>No hay ventas en el período.</p> : (
                        <Table striped bordered hover responsive>
                            <thead><tr><th>Estado</th><th>Pedidos</th><th>Total</th></tr></thead>
                            <tbody>
                                {ventas.porEstado.map((f) => (
                                    <tr key={f.estado}><td>{f.estado}</td><td>{f.cantidad}</td><td>{clp(f.total)}</td></tr>
                                ))}
                            </tbody>
                        </Table>
                    )}

                    <h4>Ventas por día</h4>
                    {ventas.porDia.length === 0 ? <p>No hay ventas en el período.</p> : (
                        <Table striped bordered hover responsive>
                            <thead><tr><th>Fecha</th><th>Pedidos</th><th>Total</th></tr></thead>
                            <tbody>
                                {ventas.porDia.map((f) => (
                                    <tr key={f.fecha}><td>{f.fecha}</td><td>{f.pedidos}</td><td>{clp(f.total)}</td></tr>
                                ))}
                            </tbody>
                        </Table>
                    )}

                    <h4>Productos más vendidos</h4>
                    {ventas.topProductos.length === 0 ? <p>No hay ventas en el período.</p> : (
                        <Table striped bordered hover responsive>
                            <thead><tr><th>Código</th><th>Producto</th><th>Unidades</th><th>Total</th></tr></thead>
                            <tbody>
                                {ventas.topProductos.map((f) => (
                                    <tr key={f.codigo}><td>{f.codigo}</td><td>{f.nombre}</td><td>{f.unidades}</td><td>{clp(f.total)}</td></tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </>
            )}

            {!cargando && critico && (
                <>
                    <h4>Stock crítico</h4>
                    {critico.productos.length === 0
                        ? <Alert variant="success">Ningún producto con stock de {critico.umbral} o menos.</Alert>
                        : (
                            <>
                                <Alert variant="warning">
                                    {critico.productos.length} producto(s) con stock de {critico.umbral} o menos.
                                </Alert>
                                <Table striped bordered hover responsive>
                                    <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Stock</th></tr></thead>
                                    <tbody>
                                        {critico.productos.map((p) => (
                                            <tr key={p.id}><td>{p.codigo}</td><td>{p.nombre}</td><td>{p.categoria}</td><td>{p.stock}</td></tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </>
                        )}
                </>
            )}

            {!cargando && categorias && (
                <>
                    <h4>Productos por categoría</h4>
                    {categorias.length === 0 ? <p>No hay categorías.</p> : (
                        <Table striped bordered hover responsive>
                            <thead><tr><th>Categoría</th><th>Productos</th><th>Stock total</th><th></th></tr></thead>
                            <tbody>
                                {categorias.map((c) => (
                                    <tr key={c.categoria} className={categoriaSel === c.categoria ? "table-active" : ""}>
                                        <td>{c.categoria}</td>
                                        <td>{c.productos}</td>
                                        <td>{c.stockTotal}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => setCategoriaSel(categoriaSel === c.categoria ? "" : c.categoria)}
                                            >
                                                {categoriaSel === c.categoria ? "Ocultar" : "Ver productos"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}

                    {categoriaSel && (
                        <>
                            <h5>Productos de {categoriaSel}</h5>
                            <Table striped bordered hover responsive>
                                <thead><tr><th>Código</th><th>Producto</th><th>Precio</th><th>Stock</th></tr></thead>
                                <tbody>
                                    {productos.filter((p) => p.categoria === categoriaSel).map((p) => (
                                        <tr key={p.id}><td>{p.codigo}</td><td>{p.nombre}</td><td>{clp(p.precio)}</td><td>{p.stock}</td></tr>
                                    ))}
                                </tbody>
                            </Table>
                        </>
                    )}
                </>
            )}
        </PlantillaAdmin>
    );
}

export default AdminReportes;