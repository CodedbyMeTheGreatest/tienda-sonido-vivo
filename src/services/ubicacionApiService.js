import { api } from './api'

export async function listarRegionesApi() {
  const r = await api.get('ubicaciones/regiones')
  return r.data
}

export async function listarComunasApi() {
  const r = await api.get('ubicaciones/comunas')
  return r.data
}