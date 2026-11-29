export function pedidoDesdeApi(p) {
  return {
    id: p.id,
    numero: `PED-${String(p.id).padStart(4, '0')}`,
    usuarioId: p.usuarioId,
    clienteNombre: p.clienteNombre ?? null,
    fecha: p.fecha,
    estado: p.estado,
    entrega: { tipo: p.tipoEntrega, direccion: p.direccion ?? '' },
    items: (p.items ?? []).map((i) => ({
      codigo: i.codigo,
      nombre: i.nombre,
      cantidad: Number(i.cantidad),
      precio: Number(i.precio)
    })),
    total: Number(p.total)
  }
}

export function crearPedidoRequestDto({ items, entrega }) {
  const dto = {
    tipoEntrega: entrega.tipo,
    items: items.map(({ producto, cantidad }) => ({
      codigo: producto.codigo,
      cantidad
    }))
  }
  if (entrega.direccion) dto.direccion = entrega.direccion
  return dto
}
