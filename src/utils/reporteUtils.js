export function fechaISO(dias = 0) {
  const f = new Date();
  f.setDate(f.getDate() + dias);
  const yyyy = f.getFullYear();
  const mm = String(f.getMonth() + 1).padStart(2, "0");
  const dd = String(f.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatearClp(numero) {
  return "$" + Math.round(Number(numero || 0)).toLocaleString("es-CL");
}

export function formatearFechaCorta(fechaStr) {
  if (!fechaStr) return "";
  const partes = String(fechaStr).slice(0, 10).split("-");
  return partes.length === 3 ? `${partes[2]}/${partes[1]}` : fechaStr;
}

export function calcularKpisVentas(ventas) {
  if (!ventas) {
    return {
      totalVentas: 0,
      cantidadPedidos: 0,
      unidadesVendidas: 0,
      ticketPromedio: 0,
    };
  }

  const totalVentas = Number(ventas.totalVentas || 0);
  const cantidadPedidos = Number(ventas.cantidadPedidos || 0);
  const unidadesVendidas = Number(ventas.unidadesVendidas || 0);
  const ticketPromedio = cantidadPedidos > 0 ? Math.round(totalVentas / cantidadPedidos) : 0;

  return {
    totalVentas,
    cantidadPedidos,
    unidadesVendidas,
    ticketPromedio,
  };
}