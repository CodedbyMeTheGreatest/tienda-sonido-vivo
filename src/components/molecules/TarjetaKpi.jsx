function TarjetaKpi(props) {
  const colClass = props.colClass ?? "col-12 col-sm-6 col-xl-3";
  const acento = props.acento ?? "rojo";
  return (
    <div className={colClass}>
      <article className={`tarjeta-kpi tarjeta-kpi-${acento}`}>
        <span className="tarjeta-kpi-titulo">{props.titulo}</span>
        <strong className="tarjeta-kpi-valor">{props.valor}</strong>
        {props.detalle && <small className="tarjeta-kpi-detalle">{props.detalle}</small>}
      </article>
    </div>
  );
}

export default TarjetaKpi;