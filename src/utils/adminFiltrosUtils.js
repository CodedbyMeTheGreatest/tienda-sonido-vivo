export function filtrarUsuariosAdmin(usuarios = [], filtros = {}) {
  const lista = Array.isArray(usuarios) ? usuarios : [];
  const busqueda = (filtros.busqueda || "").trim().toLowerCase();
  const rol = filtros.rol || "";

  return lista.filter((u) => {
    if (rol && u.rol !== rol) return false;
    if (busqueda) {
      const texto = `${u.run || ""} ${u.nombres || ""} ${u.apellidos || ""} ${u.correo || ""}`.toLowerCase();
      if (!texto.includes(busqueda)) return false;
    }
    return true;
  });
}

export function filtrarYOrdenarPedidos(pedidos = [], filtros = {}) {
  const lista = Array.isArray(pedidos) ? pedidos : [];
  const estado = filtros.estado || "";
  const busqueda = (filtros.busqueda || "").trim().toLowerCase();

  return lista
    .filter((p) => {
      if (estado && p.estado !== estado) return false;
      if (busqueda) {
        const cliente = p.clienteNombre || `Cliente #${p.usuarioId || ""}`;
        const texto = `${p.numero || ""} ${cliente} ${p.entrega?.tipo || ""}`.toLowerCase();
        if (!texto.includes(busqueda)) return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}