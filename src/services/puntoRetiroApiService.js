import { api } from './api'
import { puntoRetiroDesdeApi } from '../dto/puntoRetiro.dto'

export async function listarPuntosRetiroApi() {
  const r = await api.get('/puntos-retiro')
  return r.data.map(puntoRetiroDesdeApi)
}