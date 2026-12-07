import { api } from './api'
import { pedidoDesdeApi, crearPedidoRequestDto } from '../dto/pedido.dto'

export async function listarPedidosApi() {
  const r = await api.get('/pedidos')
  return r.data.map(pedidoDesdeApi)
}

export async function obtenerPedidoApi(id) {
  const r = await api.get(`/pedidos/${id}`)
  return pedidoDesdeApi(r.data)
}

export async function crearPedidoApi(datos) {
  const r = await api.post('/pedidos', crearPedidoRequestDto(datos))
  return pedidoDesdeApi(r.data)
}

export async function cambiarEstadoApi(id, estado, seguimiento) {
  const cuerpo = { estado }
  if (seguimiento) {
    cuerpo.empresaEnvio = seguimiento.empresa
    cuerpo.codigoSeguimiento = seguimiento.codigo
  }
  const r = await api.patch(`/pedidos/${id}/estado`, cuerpo)
  return pedidoDesdeApi(r.data)
}

export async function cancelarPedidoApi(id) {
  const r = await api.patch(`/pedidos/${id}/cancelar`, { estado: 'Cancelado' })
  return pedidoDesdeApi(r.data)
}