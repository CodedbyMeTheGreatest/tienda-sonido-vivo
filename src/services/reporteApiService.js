import { api } from './api'

export async function obtenerReporteVentasApi(desde, hasta) {
  const r = await api.get('/reportes/ventas', { params: { desde, hasta } })
  return r.data
}

export async function obtenerStockCriticoApi(umbral) {
  const r = await api.get('/reportes/stock-critico', { params: { umbral } })
  return r.data
}

export async function obtenerCategoriasApi() {
  const r = await api.get('/reportes/categorias')
  return r.data
}