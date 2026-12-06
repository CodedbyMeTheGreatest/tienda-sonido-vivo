import { useState, useEffect } from "react";
import { Alert } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TarjetaKpi from "../components/molecules/TarjetaKpi";
import FiltroReporteVentas from "../components/organisms/FiltroReporteVentas";
import GraficoVentasDia from "../components/organisms/GraficoVentasDia";
import GraficoPedidosEstado from "../components/organisms/GraficoPedidosEstado";
import TablaTopProductos from "../components/organisms/TablaTopProductos";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { obtenerMensajeError } from "../services/authService";
import { obtenerReporteVentasApi } from "../services/reporteApiService";
import { fechaISO, formatearClp, calcularKpisVentas } from "../utils/reporteUtils";

function AdminReportes() {
  useTituloPagina("Reportes de Ventas");

  const [consulta, setConsulta] = useState({ desde: fechaISO(-30), hasta: fechaISO(0) });
  const [ventas, setVentas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");

    obtenerReporteVentasApi(consulta.desde, consulta.hasta)
      .then((datos) => {
        if (activo) setVentas(datos);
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
  }, [consulta]);

  const kpis = calcularKpisVentas(ventas);

  return (
    <PlantillaAdmin>
      <section className="encabezado-pagina">
        <h2>Reportes de Ventas</h2>
      </section>

      <FiltroReporteVentas
        desdeInicial={consulta.desde}
        hastaInicial={consulta.hasta}
        onConsultar={setConsulta}
      />

      {error && <Alert variant="danger">{error}</Alert>}
      {cargando && <p>Cargando indicadores de ventas...</p>}

      {!cargando && ventas && (
        <>
          <div className="row g-3 mb-4">
            <TarjetaKpi
              titulo="Ingresos del período"
              valor={formatearClp(kpis.totalVentas)}
              detalle={`${consulta.desde} al ${consulta.hasta}`}
              acento="rojo"
            />
            <TarjetaKpi
              titulo="Pedidos realizados"
              valor={kpis.cantidadPedidos}
              detalle="Órdenes registradas"
              acento="azul"
            />
            <TarjetaKpi
              titulo="Unidades vendidas"
              valor={kpis.unidadesVendidas}
              detalle="Instrumentos y accesorios"
              acento="verde"
            />
            <TarjetaKpi
              titulo="Ticket promedio"
              valor={formatearClp(kpis.ticketPromedio)}
              detalle="Promedio por pedido"
              acento="ambar"
            />
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12 col-lg-8">
              <GraficoVentasDia datos={ventas.porDia} />
            </div>
            <div className="col-12 col-lg-4">
              <GraficoPedidosEstado datos={ventas.porEstado} />
            </div>
          </div>

          <TablaTopProductos productos={ventas.topProductos} />
        </>
      )}
    </PlantillaAdmin>
  );
}

export default AdminReportes;