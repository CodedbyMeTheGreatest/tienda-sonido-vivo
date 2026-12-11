import { describe, it, expect } from 'vitest'
import { pedidoDesdeApi, crearPedidoRequestDto } from './pedido.dto'

const respuesta = {
  id: 7,
  usuarioId: 3,
  clienteNombre: 'Ana Pérez',
  clienteEmail: 'ana@gmail.com',
  fecha: '2026-12-07T16:29:00.000Z',
  estado: 'En preparación',
  tipoEntrega: 'Despacho a domicilio',
  direccion: 'Av. Libertad 123',
  total: '45000',
  items: [{ codigo: 'GT-001', nombre: 'Guitarra', cantidad: '2', precio: '22500' }],
}

describe('pedidoDesdeApi', () => {
  it('mapea los datos básicos y convierte los números', () => {
    const pedido = pedidoDesdeApi(respuesta)
    expect(pedido.numero).toBe('PED-0007')
    expect(pedido.total).toBe(45000)
    expect(pedido.items[0]).toEqual({ codigo: 'GT-001', nombre: 'Guitarra', cantidad: 2, precio: 22500 })
    expect(pedido.entrega).toMatchObject({ tipo: 'Despacho a domicilio', direccion: 'Av. Libertad 123', puntoRetiro: null })
  })

  it('usa valores por defecto cuando faltan datos opcionales', () => {
    const pedido = pedidoDesdeApi({ id: 1, estado: 'En preparación', tipoEntrega: 'Retiro en tienda', total: 0 })
    expect(pedido.items).toEqual([])
    expect(pedido.entrega.direccion).toBe('')
    expect(pedido.clienteNombre).toBeNull()
    expect(pedido.historial).toEqual([])
    expect(pedido.seguimiento).toBeNull()
  })

  it('arma el seguimiento solo si existe un código', () => {
    expect(pedidoDesdeApi(respuesta).seguimiento).toBeNull()
    const despachado = pedidoDesdeApi({ ...respuesta, empresaEnvio: 'Starken', codigoSeguimiento: 'ST123456789' })
    expect(despachado.seguimiento).toEqual({ empresa: 'Starken', codigo: 'ST123456789' })
  })

  it('mapea el historial y muestra "Sistema" cuando no hay rol', () => {
    const pedido = pedidoDesdeApi({
      ...respuesta,
      historial: [
        { estado: 'En preparación', fecha: '2026-12-07T16:29:00.000Z', rol: 'Cliente' },
        { estado: 'Despachado', fecha: '2026-12-08T10:00:00.000Z', rol: null },
      ],
    })
    expect(pedido.historial.map((h) => h.por)).toEqual(['Cliente', 'Sistema'])
    expect(pedido.historial[1].estado).toBe('Despachado')
  })

  it('arma el punto de retiro con coordenadas numéricas', () => {
    const pedido = pedidoDesdeApi({
      ...respuesta,
      tipoEntrega: 'Retiro en tienda',
      direccion: null,
      puntoRetiroId: 2,
      puntoRetiroNombre: 'Punto Reñaca',
      puntoRetiroDireccion: 'Av. Borgoño 14500',
      puntoRetiroLatitud: '-32.9610',
      puntoRetiroLongitud: '-71.5490',
    })
    expect(pedido.entrega.puntoRetiro).toEqual({
      id: 2, nombre: 'Punto Reñaca', direccion: 'Av. Borgoño 14500', latitud: -32.961, longitud: -71.549,
    })
  })
})

describe('crearPedidoRequestDto', () => {
  const items = [{ producto: { codigo: 'GT-001' }, cantidad: 2 }]

  it('envía código y cantidad por ítem, más la dirección en despacho', () => {
    const dto = crearPedidoRequestDto({
      items,
      entrega: { tipo: 'Despacho a domicilio', direccion: 'Av. Libertad 123' },
    })
    expect(dto).toEqual({
      tipoEntrega: 'Despacho a domicilio',
      items: [{ codigo: 'GT-001', cantidad: 2 }],
      direccion: 'Av. Libertad 123',
    })
  })

  it('incluye el punto de retiro y omite la dirección vacía', () => {
    const dto = crearPedidoRequestDto({
      items,
      entrega: { tipo: 'Retiro en tienda', direccion: '', puntoRetiroId: 2 },
    })
    expect(dto.puntoRetiroId).toBe(2)
    expect(dto).not.toHaveProperty('direccion')
  })

  it('no envía puntoRetiroId si no se eligió ninguno', () => {
    const dto = crearPedidoRequestDto({
      items,
      entrega: { tipo: 'Despacho a domicilio', direccion: 'Av. 1' },
    })
    expect(dto).not.toHaveProperty('puntoRetiroId')
  })
})