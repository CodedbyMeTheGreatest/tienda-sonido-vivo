import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from './api'
import {
  crearUsuarioApi, listarUsuariosApi, actualizarUsuarioApi, desactivarUsuarioApi,
  activarUsuarioApi, obtenerPerfilApi, actualizarPerfilApi, cambiarPasswordApi,
} from './usuarioApiService'

vi.mock('./api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

const usuarioApi = {
  id: 1, run: '123456785', nombre: 'Camila', apellidos: 'Rojas',
  email: 'Camila@Gmail.com', tipo: 'Cliente',
  fecha_nacimiento: '1999-05-20T00:00:00.000Z', activo: true,
}

describe('usuarioApiService', () => {
  beforeEach(() => vi.resetAllMocks())

  it('lista los usuarios y los convierte a DTO', async () => {
    api.get.mockResolvedValue({ data: [usuarioApi] })
    const usuarios = await listarUsuariosApi()
    expect(api.get).toHaveBeenCalledWith('/usuarios')
    expect(usuarios[0]).toMatchObject({ id: 1, nombres: 'Camila', correo: 'camila@gmail.com', rol: 'Cliente' })
  })

  it('crea un usuario con el cuerpo que espera la API', async () => {
    api.post.mockResolvedValue({ data: usuarioApi })
    await crearUsuarioApi({
      run: '123456785', nombres: 'Camila', apellidos: 'Rojas',
      correo: 'camila@gmail.com', contrasena: '1234', rol: 'Vendedor',
    })
    expect(api.post).toHaveBeenCalledWith('/usuarios', {
      run: '123456785', nombre: 'Camila', apellidos: 'Rojas',
      email: 'camila@gmail.com', password: '1234', tipo: 'Vendedor',
    })
  })

  it('propaga el error cuando el correo o el RUN ya están registrados (409)', async () => {
    api.post.mockRejectedValue(new Error('Request failed with status code 409'))
    await expect(crearUsuarioApi({
      run: '123456785', nombres: 'Camila', apellidos: 'Rojas',
      correo: 'camila@gmail.com', contrasena: '1234', rol: 'Vendedor',
    })).rejects.toThrow('409')
  })

  it('actualiza un usuario por id', async () => {
    api.put.mockResolvedValue({ data: { ...usuarioApi, tipo: 'Vendedor' } })
    const usuario = await actualizarUsuarioApi(1, { nombres: 'Camila', apellidos: 'Rojas', correo: 'camila@gmail.com', rol: 'Vendedor' })
    expect(api.put).toHaveBeenCalledWith('/usuarios/1', expect.objectContaining({ tipo: 'Vendedor' }))
    expect(usuario.rol).toBe('Vendedor')
  })

  it('desactiva y reactiva un usuario', async () => {
    api.delete.mockResolvedValue({})
    api.patch.mockResolvedValue({})
    await desactivarUsuarioApi(1)
    await activarUsuarioApi(1)
    expect(api.delete).toHaveBeenCalledWith('/usuarios/1')
    expect(api.patch).toHaveBeenCalledWith('/usuarios/1/activar')
  })

  it('obtiene el perfil propio con sus datos de entrega', async () => {
    api.get.mockResolvedValue({ data: { ...usuarioApi, direccion: 'Av. Libertad 450', telefono: '+56912345678', comuna_id: 5 } })
    const perfil = await obtenerPerfilApi()
    expect(api.get).toHaveBeenCalledWith('/usuarios/me')
    expect(perfil).toMatchObject({ direccion: 'Av. Libertad 450', comunaId: 5 })
  })

  it('actualiza el perfil sin enviar el rol', async () => {
    api.put.mockResolvedValue({ data: usuarioApi })
    await actualizarPerfilApi({
      nombres: 'Camila', apellidos: 'Rojas', correo: 'camila@gmail.com',
      fechaNacimiento: '', direccion: 'Av. 1', telefono: '', comunaId: '5', rol: 'Administrador',
    })
    const [ruta, cuerpo] = api.put.mock.calls[0]
    expect(ruta).toBe('/usuarios/me')
    expect(cuerpo).not.toHaveProperty('tipo')
    expect(cuerpo.comunaId).toBe(5)
  })

  it('cambia la contraseña enviando la actual y la nueva', async () => {
    api.patch.mockResolvedValue({})
    await cambiarPasswordApi('1234', 'nueva-clave')
    expect(api.patch).toHaveBeenCalledWith('/usuarios/me/password', {
      passwordActual: '1234', passwordNueva: 'nueva-clave',
    })
  })

  it('propaga el error cuando la contraseña actual es incorrecta (400)', async () => {
    api.patch.mockRejectedValue(new Error('Request failed with status code 400'))
    await expect(cambiarPasswordApi('mala', 'nueva-clave')).rejects.toThrow('400')
  })
})