import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, renderHook, act, screen, waitFor } from '@testing-library/react'
import { SesionProvider, useSesion } from './SesionContext'
import {
  iniciarSesionApi, obtenerSesionActualApi, cerrarSesionApi, obtenerMensajeError,
} from '../services/authService'

vi.mock('../services/authService', () => ({
  iniciarSesionApi: vi.fn(),
  obtenerSesionActualApi: vi.fn(),
  cerrarSesionApi: vi.fn(),
  obtenerMensajeError: vi.fn(),
}))

const usuarioApi = { id: 1, nombre: 'Ana', apellidos: 'Díaz', tipo: 'Cliente' }

async function dibujar() {
  const hook = renderHook(() => useSesion(), { wrapper: SesionProvider })
  // el proveedor muestra "Verificando sesión..." hasta que /auth/me responde
  await waitFor(() => expect(hook.result.current).not.toBeNull())
  return hook
}

async function iniciarComoAna(result) {
  iniciarSesionApi.mockResolvedValue({ mensaje: 'ok', usuario: usuarioApi })
  await act(async () => { await result.current.iniciarSesion('ana@gmail.com', '1234') })
}

describe('SesionContext', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    // por defecto: visitante sin sesión (el servidor responde 401 a /auth/me)
    obtenerSesionActualApi.mockRejectedValue({ response: { status: 401 } })
    cerrarSesionApi.mockResolvedValue({})
  })

  it('lanza un error si useSesion se usa fuera del proveedor', () => {
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useSesion())).toThrow('useSesion debe usarse dentro de un SesionProvider')
    consola.mockRestore()
  })

  it('muestra "Verificando sesión..." mientras consulta al servidor', () => {
    obtenerSesionActualApi.mockReturnValue(new Promise(() => {}))
    render(<SesionProvider><p>contenido de la tienda</p></SesionProvider>)
    expect(screen.getByRole('status')).toHaveTextContent('Verificando sesión...')
    expect(screen.queryByText('contenido de la tienda')).not.toBeInTheDocument()
  })

  it('sin sesión activa (401), el usuario queda en null', async () => {
    const { result } = await dibujar()
    expect(obtenerSesionActualApi).toHaveBeenCalledTimes(1)
    expect(result.current.usuario).toBeNull()
  })

  it('con una sesión válida, carga el usuario desde /auth/me', async () => {
    obtenerSesionActualApi.mockResolvedValue({ usuario: { ...usuarioApi, email: 'Ana@Gmail.com' } })
    const { result } = await dibujar()
    expect(result.current.usuario).toMatchObject({ id: 1, nombres: 'Ana', rol: 'Cliente', correo: 'ana@gmail.com' })
  })

  it('inicia sesión: envía las credenciales normalizadas y toma el correo ingresado', async () => {
    iniciarSesionApi.mockResolvedValue({ mensaje: 'ok', usuario: usuarioApi })
    const { result } = await dibujar()
    let ok
    await act(async () => { ok = await result.current.iniciarSesion('  Ana@Gmail.com ', '1234') })
    expect(ok).toBe(true)
    expect(iniciarSesionApi).toHaveBeenCalledWith({ email: 'ana@gmail.com', password: '1234' })
    expect(result.current.usuario).toMatchObject({ id: 1, nombres: 'Ana', rol: 'Cliente', correo: 'ana@gmail.com' })
  })

  it('si el servidor devuelve el correo, usa ese', async () => {
    iniciarSesionApi.mockResolvedValue({ usuario: { ...usuarioApi, email: 'ana.real@gmail.com' } })
    const { result } = await dibujar()
    await act(async () => { await result.current.iniciarSesion('otro@gmail.com', '1234') })
    expect(result.current.usuario.correo).toBe('ana.real@gmail.com')
  })

  it('no guarda tokens ni datos de sesión en localStorage (la cookie es HttpOnly)', async () => {
    const { result } = await dibujar()
    await iniciarComoAna(result)
    expect(result.current.usuario).not.toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('con credenciales incorrectas (401) devuelve false y no deja sesión', async () => {
    iniciarSesionApi.mockRejectedValue({ response: { status: 401 } })
    const { result } = await dibujar()
    let ok
    await act(async () => { ok = await result.current.iniciarSesion('ana@gmail.com', 'mala') })
    expect(ok).toBe(false)
    expect(result.current.usuario).toBeNull()
  })

  it('ante otro error lanza el mensaje legible', async () => {
    iniciarSesionApi.mockRejectedValue({ code: 'ECONNABORTED' })
    obtenerMensajeError.mockReturnValue('La API tardó demasiado. Intenta de nuevo.')
    const { result } = await dibujar()
    await act(async () => {
      await expect(result.current.iniciarSesion('ana@gmail.com', '1234'))
        .rejects.toThrow('La API tardó demasiado. Intenta de nuevo.')
    })
  })

  it('cierra la sesión: avisa al servidor y deja el usuario en null', async () => {
    const { result } = await dibujar()
    await iniciarComoAna(result)
    await act(async () => { await result.current.cerrarSesion() })
    expect(cerrarSesionApi).toHaveBeenCalledTimes(1)
    expect(result.current.usuario).toBeNull()
  })

  it('cierra la sesión local aunque falle el aviso al servidor', async () => {
    const { result } = await dibujar()
    await iniciarComoAna(result)
    cerrarSesionApi.mockRejectedValue(new Error('sin conexión'))
    await act(async () => { await result.current.cerrarSesion() })
    expect(result.current.usuario).toBeNull()
  })

  it('actualizarSesion cambia los datos del usuario actual', async () => {
    const { result } = await dibujar()
    await iniciarComoAna(result)
    act(() => result.current.actualizarSesion({ nombres: 'Ana María' }))
    expect(result.current.usuario.nombres).toBe('Ana María')
  })

  it('actualizarSesion no crea una sesión si no hay usuario', async () => {
    const { result } = await dibujar()
    act(() => result.current.actualizarSesion({ nombres: 'Fantasma' }))
    expect(result.current.usuario).toBeNull()
  })
})