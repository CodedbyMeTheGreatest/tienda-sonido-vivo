import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from './api'
import {
  listarProductosApi, crearProductoApi, actualizarProductoApi, actualizarStockApi,
  eliminarProductoApi, listarMarcasApi, listarModelosApi,
} from './productoApiService'

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

const productoApi = {
  id: 1, codigo: 'GA001', categoria: 'Guitarras', nombre: 'Guitarra Acústica',
  descripcion: 'Cuerdas de acero', precio: '120000', stock: '5',
  marca: 'Yamaha', modelo: 'F310', marca_id: 2, modelo_id: 4,
}

const formulario = {
  codigo: ' ga001 ', categoria: 'Guitarras', nombre: 'Guitarra Acústica',
  descripcion: 'Cuerdas de acero', precio: '120000', stock: '5', marcaId: 2, modeloId: 4,
}

describe('productoApiService', () => {
  beforeEach(() => vi.resetAllMocks())

  it('lista los productos y los convierte a DTO', async () => {
    api.get.mockResolvedValue({ data: [productoApi] })
    const productos = await listarProductosApi()
    expect(api.get).toHaveBeenCalledWith('/productos')
    expect(productos[0]).toMatchObject({ codigo: 'GA001', precio: 120000, stock: 5 })
  })

  it('crea un producto enviando el cuerpo normalizado', async () => {
    api.post.mockResolvedValue({ data: productoApi })
    const creado = await crearProductoApi(formulario)
    expect(api.post).toHaveBeenCalledWith('/productos', expect.objectContaining({
      codigo: 'GA001', precio: 120000, stock: 5, marcaId: 2, modeloId: 4,
    }))
    expect(creado.id).toBe(1)
  })

  it('propaga el error cuando el código ya existe (409)', async () => {
    api.post.mockRejectedValue(new Error('Request failed with status code 409'))
    await expect(crearProductoApi(formulario)).rejects.toThrow('409')
  })

  it('actualiza un producto por id', async () => {
    api.put.mockResolvedValue({ data: { ...productoApi, precio: '130000' } })
    const actualizado = await actualizarProductoApi(1, formulario)
    expect(api.put).toHaveBeenCalledWith('/productos/1', expect.objectContaining({ codigo: 'GA001' }))
    expect(actualizado.precio).toBe(130000)
  })

  it('propaga el error cuando el producto no existe (404)', async () => {
    api.put.mockRejectedValue(new Error('Request failed with status code 404'))
    await expect(actualizarProductoApi(99, formulario)).rejects.toThrow('404')
  })

  it('actualiza solo el stock', async () => {
    api.patch.mockResolvedValue({ data: { ...productoApi, stock: '8' } })
    const producto = await actualizarStockApi(1, 8)
    expect(api.patch).toHaveBeenCalledWith('/productos/1/stock', { stock: 8 })
    expect(producto.stock).toBe(8)
  })

  it('elimina un producto por id', async () => {
    api.delete.mockResolvedValue({})
    await expect(eliminarProductoApi(1)).resolves.toBeUndefined()
    expect(api.delete).toHaveBeenCalledWith('/productos/1')
  })

  it('lista las marcas', async () => {
    api.get.mockResolvedValue({ data: [{ id: 2, nombre: 'Yamaha' }] })
    expect(await listarMarcasApi()).toEqual([{ id: 2, nombre: 'Yamaha' }])
    expect(api.get).toHaveBeenCalledWith('/catalogo/marcas')
  })

  it('lista los modelos de una marca', async () => {
    api.get.mockResolvedValue({ data: [{ id: 4, nombre: 'F310' }] })
    expect(await listarModelosApi(2)).toEqual([{ id: 4, nombre: 'F310' }])
    expect(api.get).toHaveBeenCalledWith('/catalogo/modelos', { params: { marcaId: 2 } })
  })
})