import { formatearNumeroPedido } from "../utils/pedidos";

export function pedidoDesdeApi(p) {
  return {
    id: p.id,
    numero: formatearNumeroPedido(p.id),
    clienteEmail: p.clienteEmail ?? null,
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
    seguimiento: p.codigoSeguimiento
      ? { empresa: p.empresaEnvio, codigo: p.codigoSeguimiento }
      : null,
    historial: (p.historial ?? []).map((h) => ({
      estado: h.estado,
      fecha: h.fecha,
      por: h.rol ?? 'Sistema',
    })),
    entrega: {
      tipo: p.tipoEntrega,
      direccion: p.direccion ?? '',
      puntoRetiro: p.puntoRetiroId
        ? {
            id: p.puntoRetiroId,
            nombre: p.puntoRetiroNombre,
            direccion: p.puntoRetiroDireccion,
            latitud: Number(p.puntoRetiroLatitud),
            longitud: Number(p.puntoRetiroLongitud),
          }
        : null,
    },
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
  if (entrega.puntoRetiroId) dto.puntoRetiroId = entrega.puntoRetiroId
  return dto
}
