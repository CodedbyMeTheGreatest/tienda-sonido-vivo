import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { AxiosError } from 'axios'
import { api } from './api'

const respuestaOk = (config, data = {}) => ({ data, status: 200, statusText: 'OK', headers: {}, config })
const errorHttp = (config, status) =>
  new AxiosError(`Request failed with status code ${status}`, 'ERR_BAD_REQUEST', config, null,
    { data: {}, status, statusText: '', headers: {}, config })

let adaptador
let asignar

const urlsLlamadas = () => adaptador.mock.calls.map(([config]) => config.url)
const renovaciones = () => urlsLlamadas().filter((url) => url === '/auth/refresh').length

describe('api (interceptor de sesión)', () => {
  beforeEach(() => {
    adaptador = vi.fn()
    api.defaults.adapter = adaptador
    asignar = vi.fn()
    vi.stubGlobal('location', { assign: asignar })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('envía las cookies en cada petición', async () => {
    adaptador.mockImplementation(async (config) => respuestaOk(config))
    await api.get('/productos')
    expect(api.defaults.withCredentials).toBe(true)
    expect(adaptador.mock.calls[0][0].withCredentials).toBe(true)
  })

  it('una respuesta exitosa pasa sin renovar nada', async () => {
    adaptador.mockImplementation(async (config) => respuestaOk(config, [{ id: 1 }]))
    const respuesta = await api.get('/productos')
    expect(respuesta.data).toEqual([{ id: 1 }])
    expect(urlsLlamadas()).toEqual(['/productos'])
  })

  it('ante un 401 renueva la sesión y reintenta la petición original', async () => {
    let intentos = 0
    adaptador.mockImplementation(async (config) => {
      if (config.url === '/auth/refresh') return respuestaOk(config)
      intentos += 1
      if (intentos === 1) throw errorHttp(config, 401)
      return respuestaOk(config, [{ id: 1 }])
    })
    const respuesta = await api.get('/productos')
    expect(respuesta.data).toEqual([{ id: 1 }])
    expect(urlsLlamadas()).toEqual(['/productos', '/auth/refresh', '/productos'])
    expect(asignar).not.toHaveBeenCalled()
  })

  it('al recargar con el token de acceso vencido, /auth/me se recupera sin expulsar al usuario', async () => {
    let intentos = 0
    adaptador.mockImplementation(async (config) => {
      if (config.url === '/auth/refresh') return respuestaOk(config)
      intentos += 1
      if (intentos === 1) throw errorHttp(config, 401)
      return respuestaOk(config, { usuario: { id: 1 } })
    })
    const respuesta = await api.get('/auth/me')
    expect(respuesta.data).toEqual({ usuario: { id: 1 } })
    expect(urlsLlamadas()).toEqual(['/auth/me', '/auth/refresh', '/auth/me'])
  })

  it('varias peticiones con 401 a la vez comparten una sola renovación', async () => {
    const intentos = {}
    adaptador.mockImplementation(async (config) => {
      if (config.url === '/auth/refresh') return respuestaOk(config)
      intentos[config.url] = (intentos[config.url] ?? 0) + 1
      if (intentos[config.url] === 1) throw errorHttp(config, 401)
      return respuestaOk(config, 'ok')
    })
    await Promise.all([api.get('/pedidos'), api.get('/productos')])
    expect(renovaciones()).toBe(1)
  })

  it('si tras renovar el servidor sigue respondiendo 401, no entra en bucle', async () => {
    adaptador.mockImplementation(async (config) => {
      if (config.url === '/auth/refresh') return respuestaOk(config)
      throw errorHttp(config, 401)
    })
    await expect(api.get('/pedidos')).rejects.toMatchObject({ response: { status: 401 } })
    expect(urlsLlamadas()).toEqual(['/pedidos', '/auth/refresh', '/pedidos'])
  })

  it('si la renovación falla, redirige al login y rechaza la petición', async () => {
    adaptador.mockImplementation(async (config) => { throw errorHttp(config, 401) })
    await expect(api.get('/pedidos')).rejects.toMatchObject({ response: { status: 401 } })
    expect(renovaciones()).toBe(1)
    expect(asignar).toHaveBeenCalledWith(import.meta.env.BASE_URL + 'login')
  })

  it('si /auth/me falla sin sesión, no redirige (no se expulsa a los visitantes)', async () => {
    adaptador.mockImplementation(async (config) => { throw errorHttp(config, 401) })
    await expect(api.get('/auth/me')).rejects.toMatchObject({ response: { status: 401 } })
    expect(asignar).not.toHaveBeenCalled()
  })

  it.each(['/auth/login', '/auth/registro', '/auth/logout'])(
    'un 401 en %s no intenta renovar la sesión', async (ruta) => {
      adaptador.mockImplementation(async (config) => { throw errorHttp(config, 401) })
      await expect(api.post(ruta, {})).rejects.toMatchObject({ response: { status: 401 } })
      expect(urlsLlamadas()).toEqual([ruta])
      expect(asignar).not.toHaveBeenCalled()
    },
  )

  it.each([403, 404, 409, 500])('un error %i se propaga sin renovar la sesión', async (estado) => {
    adaptador.mockImplementation(async (config) => { throw errorHttp(config, estado) })
    await expect(api.get('/pedidos/9')).rejects.toMatchObject({ response: { status: estado } })
    expect(renovaciones()).toBe(0)
  })

  it('un error de red sin respuesta se propaga sin renovar', async () => {
    adaptador.mockImplementation(async (config) => {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config)
    })
    await expect(api.get('/productos')).rejects.toMatchObject({ code: 'ERR_NETWORK' })
    expect(renovaciones()).toBe(0)
  })
})