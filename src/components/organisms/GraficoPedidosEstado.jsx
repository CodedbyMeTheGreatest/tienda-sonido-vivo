import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { formatearClp } from "../../utils/reporteUtils";

const COLORES_ESTADO = {
  "En preparación": "#f59e0b",
  Despachado: "#3b82f6",
  Entregado: "#16a34a",
  Cancelado: "#dc2626",
};

function GraficoPedidosEstado(props) {
  const datos = props.datos ?? [];
  const serie = datos.map((d) => ({
    name: d.estado,
    value: Number(d.cantidad || 0),
    total: Number(d.total || 0),
  }));

  return (
    <article className="panel-card h-100">
      <div className="panel-card-header">
        <h3 className="panel-card-titulo">Pedidos por estado</h3>
        <small className="text-muted">Distribución operativa</small>
      </div>

      {serie.length === 0 ? (
        <p className="mensaje-vacio">Sin pedidos en este período.</p>
      ) : (
        <div style={{ width: "100%", height: 290 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={serie}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={3}
              >
                {serie.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={COLORES_ESTADO[entry.name] || ["#1a1a1a", "#6c757d", "#0d6efd"][idx % 3]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(cantidad, nombre, item) => [
                  `${cantidad} pedidos (${formatearClp(item.payload.total)})`,
                  nombre,
                ]}
              />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

export default GraficoPedidosEstado;