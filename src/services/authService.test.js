import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from './api'
import {
  registrarUsuario, iniciarSesionApi, obtenerSesionActualApi, cerrarSesionApi, obtenerMensajeError,
} from './authService'

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn() },
}))

describe('authService', () => {
  beforeEach(() => vi.resetAllMocks())

  it('registra un usuario y devuelve la respuesta', async () => {
    api.post.mockResolvedValue({ data: { id: 1 } })
    expect(await registrarUsuario({ email: 'a@gmail.com' })).toEqual({ id: 1 })
    expect(api.post).toHaveBeenCalledWith('/auth/registro', { email: 'a@gmail.com' })
  })

  it('inicia sesión y devuelve el token', async () => {
    api.post.mockResolvedValue({ data: { token: 'abc', usuario: { id: 1 } } })
    const respuesta = await iniciarSesionApi({ email: 'a@gmail.com', password: '1234' })
    expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'a@gmail.com', password: '1234' })
    expect(respuesta.token).toBe('abc')
  })

  it('propaga el error cuando las credenciales son incorrectas (401)', async () => {
    api.post.mockRejectedValue(new Error('Request failed with status code 401'))
    await expect(iniciarSesionApi({ email: 'a@gmail.com', password: 'mala' })).rejects.toThrow('401')
  })

  it('consulta la sesión actual', async () => {
    api.get.mockResolvedValue({ data: { usuario: { id: 1 } } })
    expect(await obtenerSesionActualApi()).toEqual({ usuario: { id: 1 } })
    expect(api.get).toHaveBeenCalledWith('/auth/me')
  })

  it('cierra la sesión en el servidor', async () => {
    api.post.mockResolvedValue({})
    await cerrarSesionApi()
    expect(api.post).toHaveBeenCalledWith('/auth/logout')
  })
})

describe('obtenerMensajeError', () => {
  it('usa el mensaje que envía la API', () => {
    const error = { response: { status: 409, data: { error: 'El correo ya está registrado' } } }
    expect(obtenerMensajeError(error)).toBe('El correo ya está registrado')
  })

  it('informa el código cuando la API responde sin mensaje', () => {
    const error = { response: { status: 500, data: {} } }
    expect(obtenerMensajeError(error)).toBe('La API respondió con un error (500).')
  })

  it('avisa cuando la API tarda demasiado', () => {
    expect(obtenerMensajeError({ code: 'ECONNABORTED', request: {} })).toBe('La API tardó demasiado. Intenta de nuevo.')
  })

  it('avisa cuando no se puede contactar la API', () => {
    expect(obtenerMensajeError({ request: {} })).toBe('No fue posible contactar la API. Revisa la conexión y su dirección.')
  })

  it('usa el mensaje del error o uno genérico', () => {
    expect(obtenerMensajeError(new Error('Falla local'))).toBe('Falla local')
    expect(obtenerMensajeError({})).toBe('Ocurrió un error inesperado.')
  })
})