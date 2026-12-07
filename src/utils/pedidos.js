export const ENTREGAS = ['Despacho a domicilio', 'Retiro en tienda']
export const ENTREGA_DESPACHO = ENTREGAS[0]
export const EMPRESAS_ENVIO = ['Starken', 'Chilexpress']

export const META_ESTADOS = {
  'En preparación': {
    color: 'amber',
    siguienteAdmin: 'Despachado',
    textoBotonAdmin: 'Marcar como Despachado',
    puedeCancelarCliente: true
  },
  'Despachado': {
    color: 'blue',
    siguienteAdmin: 'Entregado',
    textoBotonAdmin: 'Marcar como Entregado',
    puedeCancelarCliente: false
  },
  'Entregado': {
    color: 'green',
    siguienteAdmin: null,
    textoBotonAdmin: 'Entregado',
    puedeCancelarCliente: false
  },
  'Cancelado': {
    color: 'red',
    siguienteAdmin: null,
    textoBotonAdmin: 'Cancelado',
    puedeCancelarCliente: false
  }
};
export const ESTADOS_PEDIDO = Object.keys(META_ESTADOS);

export function puedeCancelarPedido(pedido, usuario) {
  if (!pedido || !usuario) return false;
  const meta = META_ESTADOS[pedido.estado];
  return Boolean(meta?.puedeCancelarCliente) && pedido.usuarioId === usuario.id;
}

export function limitarCantidad(cantidad, stock) {
  return Math.max(0, Math.min(cantidad, stock))
}

export function puedeAgregar(cantidadActual, stock) {
  return limitarCantidad(cantidadActual + 1, stock) > cantidadActual
}

export function aLineasPedido(items) {
  return items.map(({ producto, cantidad }) => ({
    codigo: producto.codigo,
    nombre: producto.nombre,
    precio: producto.precio,
    cantidad,
  }))
}

export function calcularTotal(lineas) {
  return lineas.reduce((suma, l) => suma + l.precio * l.cantidad, 0)
}

export function validarStock(items, productos) {
  return items.flatMap(({ producto, cantidad }) => {
    const actual = productos.find((p) => p.codigo === producto.codigo)
    const disponible = actual ? actual.stock : 0
    return cantidad > disponible ? [{ nombre: producto.nombre, disponible }] : []
  })
}
export function formatearNumeroPedido(id) {
  return `PED-${String(id).padStart(4, '0')}`
}

export function requiereSeguimiento(pedido, siguienteEstado) {
  return siguienteEstado === 'Despachado' && pedido.entrega.tipo === ENTREGA_DESPACHO
}

export const ENTREGA_RETIRO = ENTREGAS[1]

export function etiquetaPuntoRetiro(p) {
  return `${p.nombre} — ${p.direccion}`
}