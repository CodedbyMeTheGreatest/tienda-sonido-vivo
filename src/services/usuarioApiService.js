import { api } from './api'
import { usuarioDesdeApi, actualizarUsuarioDto, crearUsuarioDto, perfilDesdeApi, actualizarPerfilDto } from '../dto/usuario.dto'

export async function crearUsuarioApi(valores) {
  const r = await api.post('/usuarios', crearUsuarioDto(valores))
  return usuarioDesdeApi(r.data)
}

export async function listarUsuariosApi() {
  const r = await api.get('/usuarios')
  return r.data.map(usuarioDesdeApi)
}

export async function actualizarUsuarioApi(id, valores) {
  const r = await api.put(`/usuarios/${id}`, actualizarUsuarioDto(valores))
  return usuarioDesdeApi(r.data)
}

export async function desactivarUsuarioApi(id) {
  await api.delete(`/usuarios/${id}`)
}
export async function activarUsuarioApi(id) {
  await api.patch(`/usuarios/${id}/activar`)
}

export async function obtenerPerfilApi() {
  const r = await api.get('/usuarios/me')
  return perfilDesdeApi(r.data)
}

export async function actualizarPerfilApi(valores) {
  const r = await api.put('/usuarios/me', actualizarPerfilDto(valores))
  return perfilDesdeApi(r.data)
}

export async function cambiarPasswordApi(passwordActual, passwordNueva) {
  await api.patch('/usuarios/me/password', { passwordActual, passwordNueva })
}