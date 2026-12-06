import { useState, useEffect } from "react";
import { Alert } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TarjetaKpi from "../components/molecules/TarjetaKpi";
import TablaCategoriasAdmin from "../components/organisms/TablaCategoriasAdmin";
import DetalleCategoriaProductos from "../components/organisms/DetalleCategoriaProductos";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { obtenerMensajeError } from "../services/authService";
import { obtenerCategoriasApi } from "../services/reporteApiService";
import { listarProductosApi } from "../services/productoApiService";

function AdminCategorias() {
  useTituloPagina("Categorías del Catálogo");

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categoriaSel, setCategoriaSel] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");

    Promise.all([obtenerCategoriasApi(), listarProductosApi()])
      .then(([cats, prods]) => {
        if (!activo) return;
        setCategorias(cats);
        setProductos(prods);
      })
      .catch((e) => {
        if (activo) setError(obtenerMensajeError(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const totalStock = categorias.reduce((acc, c) => acc + Number(c.stockTotal || 0), 0);
  const productosFiltrados = productos.filter((p) => p.categoria === categoriaSel);

  return (
    <PlantillaAdmin>
      <section className="encabezado-pagina">
        <h2>Categorías del Catálogo</h2>
      </section>

      {error && <Alert variant="danger">{error}</Alert>}
      {cargando && <p>Cargando categorías...</p>}

      {!cargando && (
        <>
          <div className="row g-3 mb-4">
            <TarjetaKpi
              titulo="Categorías activas"
              valor={categorias.length}
              detalle="Familias de instrumentos"
              acento="rojo"
              colClass="col-12 col-md-4"
            />
            <TarjetaKpi
              titulo="Total de referencias"
              valor={productos.length}
              detalle="Productos en catálogo"
              acento="azul"
              colClass="col-12 col-md-4"
            />
            <TarjetaKpi
              titulo="Unidades en bodega"
              valor={totalStock}
              detalle="Inventario total disponible"
              acento="verde"
              colClass="col-12 col-md-4"
            />
          </div>

          <TablaCategoriasAdmin
            categorias={categorias}
            categoriaSeleccionada={categoriaSel}
            onSeleccionar={setCategoriaSel}
          />

          <DetalleCategoriaProductos
            categoria={categoriaSel}
            productos={productosFiltrados}
            onCerrar={() => setCategoriaSel("")}
          />
        </>
      )}
    </PlantillaAdmin>
  );
}

export default AdminCategorias;