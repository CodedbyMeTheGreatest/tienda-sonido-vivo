import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from './api'
import {
  listarPedidosApi, obtenerPedidoApi, crearPedidoApi, cambiarEstadoApi, cancelarPedidoApi,
} from './pedidoApiService'

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}))

const pedidoApi = {
  id: 7, usuarioId: 3, estado: 'En preparación',
  tipoEntrega: 'Retiro en tienda', total: 1000, items: [],
}

describe('pedidoApiService', () => {
  beforeEach(() => vi.resetAllMocks())

  it('lista los pedidos y los convierte a DTO', async () => {
    api.get.mockResolvedValue({ data: [pedidoApi] })
    const pedidos = await listarPedidosApi()
    expect(api.get).toHaveBeenCalledWith('/pedidos')
    expect(pedidos[0].numero).toBe('PED-0007')
  })

  it('obtiene un pedido por id', async () => {
    api.get.mockResolvedValue({ data: pedidoApi })
    const pedido = await obtenerPedidoApi(7)
    expect(api.get).toHaveBeenCalledWith('/pedidos/7')
    expect(pedido.estado).toBe('En preparación')
  })

  it('propaga el error cuando el pedido es de otra persona (403)', async () => {
    api.get.mockRejectedValue(new Error('Request failed with status code 403'))
    await expect(obtenerPedidoApi(9)).rejects.toThrow('403')
  })

  it('crea un pedido con el cuerpo que espera la API', async () => {
    api.post.mockResolvedValue({ data: { ...pedidoApi, id: 8 } })
    const pedido = await crearPedidoApi({
      items: [{ producto: { codigo: 'GT-001' }, cantidad: 1 }],
      entrega: { tipo: 'Retiro en tienda', direccion: '', puntoRetiroId: 2 },
    })
    expect(api.post).toHaveBeenCalledWith('/pedidos', {
      tipoEntrega: 'Retiro en tienda',
      items: [{ codigo: 'GT-001', cantidad: 1 }],
      puntoRetiroId: 2,
    })
    expect(pedido.numero).toBe('PED-0008')
  })

  it('cambia el estado sin datos de seguimiento', async () => {
    api.patch.mockResolvedValue({ data: { ...pedidoApi, estado: 'Entregado' } })
    const pedido = await cambiarEstadoApi(7, 'Entregado')
    expect(api.patch).toHaveBeenCalledWith('/pedidos/7/estado', { estado: 'Entregado' })
    expect(pedido.estado).toBe('Entregado')
  })

  it('envía empresa y código al despachar', async () => {
    api.patch.mockResolvedValue({ data: { ...pedidoApi, estado: 'Despachado' } })
    await cambiarEstadoApi(7, 'Despachado', { empresa: 'Starken', codigo: 'ST123456789' })
    expect(api.patch).toHaveBeenCalledWith('/pedidos/7/estado', {
      estado: 'Despachado', empresaEnvio: 'Starken', codigoSeguimiento: 'ST123456789',
    })
  })

  it('cancela un pedido y devuelve el pedido mapeado', async () => {
    api.patch.mockResolvedValue({ data: { ...pedidoApi, estado: 'Cancelado' } })
    const pedido = await cancelarPedidoApi(7)
    expect(api.patch).toHaveBeenCalledWith('/pedidos/7/cancelar', { estado: 'Cancelado' })
    expect(pedido.estado).toBe('Cancelado')
  })
})