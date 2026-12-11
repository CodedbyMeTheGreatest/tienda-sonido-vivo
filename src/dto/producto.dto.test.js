import { describe, it, expect } from 'vitest'
import { productoDesdeApi, productoRequestDto } from './producto.dto'

describe('productoDesdeApi', () => {
  it('convierte precio y stock a número y conserva el resto', () => {
    const producto = productoDesdeApi({
      id: 1, codigo: 'GA001', categoria: 'Guitarras', nombre: 'Guitarra Acústica',
      descripcion: 'Cuerdas de acero', precio: '120000.00', stock: '5',
      marca: 'Yamaha', modelo: 'F310', marcaId: 2, modeloId: 4,
    })
    expect(producto.precio).toBe(120000)
    expect(producto.stock).toBe(5)
    expect(producto).toMatchObject({ codigo: 'GA001', marca: 'Yamaha', modelo: 'F310', marcaId: 2, modeloId: 4 })
  })

  it('acepta los ids de marca y modelo en snake_case', () => {
    const producto = productoDesdeApi({ id: 1, precio: 1, stock: 1, marca_id: 2, modelo_id: 4 })
    expect(producto.marcaId).toBe(2)
    expect(producto.modeloId).toBe(4)
  })
})

describe('productoRequestDto', () => {
  it('normaliza código y textos y convierte los números', () => {
    const dto = productoRequestDto({
      codigo: ' ga001 ', categoria: 'Guitarras', nombre: ' Guitarra ', descripcion: ' Cuerdas de acero ',
      precio: '120000', stock: '5', marcaId: 2, modeloId: 4,
    })
    expect(dto).toEqual({
      codigo: 'GA001', categoria: 'Guitarras', nombre: 'Guitarra', descripcion: 'Cuerdas de acero',
      precio: 120000, stock: 5, marcaId: 2, modeloId: 4,
    })
  })
})