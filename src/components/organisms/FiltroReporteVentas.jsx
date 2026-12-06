import { useState } from "react";
import Boton from "../atoms/Boton";
import { fechaISO } from "../../utils/reporteUtils";

function FiltroReporteVentas(props) {
  const onConsultar = props.onConsultar;
  const [desde, setDesde] = useState(props.desdeInicial);
  const [hasta, setHasta] = useState(props.hastaInicial);

  const aplicarRangoRapido = (dias) => {
    const nuevoDesde = fechaISO(-dias);
    const nuevoHasta = fechaISO(0);
    setDesde(nuevoDesde);
    setHasta(nuevoHasta);
    onConsultar({ desde: nuevoDesde, hasta: nuevoHasta });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onConsultar({ desde, hasta });
  };

  return (
    <section className="panel-card mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span className="fw-bold text-dark">Período de análisis</span>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => aplicarRangoRapido(7)}>
            Últimos 7 días
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => aplicarRangoRapido(30)}>
            Últimos 30 días
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => aplicarRangoRapido(90)}>
            Últimos 90 días
          </button>
        </div>
      </div>

      <form className="row g-3 align-items-end" onSubmit={handleSubmit}>
        <div className="col-12 col-sm-4 col-md-4">
          <label htmlFor="desde" className="form-label fw-semibold mb-1">Desde</label>
          <input
            id="desde"
            type="date"
            className="form-control"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
          />
        </div>
        <div className="col-12 col-sm-4 col-md-4">
          <label htmlFor="hasta" className="form-label fw-semibold mb-1">Hasta</label>
          <input
            id="hasta"
            type="date"
            className="form-control"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
          />
        </div>
        <div className="col-12 col-sm-4 col-md-4 d-grid">
          <Boton tipo="submit" className="btn-enlace py-2" texto="Actualizar reporte" />
        </div>
      </form>
    </section>
  );
}

export default FiltroReporteVentas;