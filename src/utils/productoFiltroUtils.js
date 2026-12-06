export function filtrarProductosAdmin(productos = [], filtros = {}) {
  const lista = Array.isArray(productos) ? productos : [];
  const busqueda = (filtros.busqueda || "").trim().toLowerCase();
  const soloCritico = Boolean(filtros.soloCritico);
  const umbral = Number(filtros.umbral ?? 5);

  return lista.filter((p) => {
    if (soloCritico && Number(p.stock ?? 0) > umbral) {
      return false;
    }
    if (busqueda) {
      const texto = `${p.codigo || ""} ${p.nombre || ""} ${p.categoria || ""}`.toLowerCase();
      if (!texto.includes(busqueda)) return false;
    }
    return true;
  });
}

export function contarStockCritico(productos = [], umbral = 5) {
  const lista = Array.isArray(productos) ? productos : [];
  return lista.filter((p) => Number(p.stock ?? 0) <= umbral).length;
}