function InsigniaStock(props) {
  const umbral = props.umbral ?? 5;
  const cantidad = Number(props.stock ?? 0);

  if (cantidad === 0) {
    return <span className="insignia-stock insignia-stock-agotado">Agotado (0)</span>;
  }
  if (cantidad <= umbral) {
    return <span className="insignia-stock insignia-stock-bajo">Crítico ({cantidad})</span>;
  }
  return <span className="insignia-stock insignia-stock-ok">{cantidad} unid.</span>;
}

export default InsigniaStock;