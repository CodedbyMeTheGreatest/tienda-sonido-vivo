import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatearClp, formatearFechaCorta } from "../../utils/reporteUtils";

function GraficoVentasDia(props) {
  const datos = props.datos ?? [];
  const serie = datos.map((d) => ({
    ...d,
    fechaCorta: formatearFechaCorta(d.fecha),
    totalNum: Number(d.total || 0),
  }));

  return (
    <article className="panel-card h-100">
      <div className="panel-card-header">
        <h3 className="panel-card-titulo">Evolución de ingresos diarios</h3>
        <small className="text-muted">Monto vendido por jornada</small>
      </div>

      {serie.length === 0 ? (
        <p className="mensaje-vacio">No hay ventas registradas en este período.</p>
      ) : (
        <div style={{ width: "100%", height: 290 }}>
          <ResponsiveContainer>
            <AreaChart data={serie} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradienteVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d32f2f" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#d32f2f" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ececec" />
              <XAxis dataKey="fechaCorta" tick={{ fontSize: 12, fill: "#555" }} />
              <YAxis
                tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                tick={{ fontSize: 12, fill: "#555" }}
                width={58}
              />
              <Tooltip
                formatter={(valor) => [formatearClp(valor), "Total vendido"]}
                labelFormatter={(label) => `Fecha: ${label}`}
              />
              <Area
                type="monotone"
                dataKey="totalNum"
                stroke="#d32f2f"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradienteVentas)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

export default GraficoVentasDia;