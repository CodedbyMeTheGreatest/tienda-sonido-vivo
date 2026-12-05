import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 10000,
  withCredentials: true // Obligatorio para enviar y recibir cookies HttpOnly
})

let promesaRefresh = null

function renovarToken() {
  if (!promesaRefresh) {
    promesaRefresh = api
      .post('/auth/refresh')
      .finally(() => {
        promesaRefresh = null
      })
  }
  return promesaRefresh
}

api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const configOriginal = error.config
    const url = configOriginal?.url || ''

    const esRutaPublicaAuth =
      url.startsWith('/auth/login') ||
      url.startsWith('/auth/registro') ||
      url.startsWith('/auth/refresh') ||
      url.startsWith('/auth/logout')

    if (error.response?.status === 401 && !configOriginal?._reintentado && !esRutaPublicaAuth) {
      configOriginal._reintentado = true
      try {
        await renovarToken()
        return api(configOriginal)
      } catch (errorRefresh) {
        // Si falló /auth/me al cargar la tienda, no redirigimos a /login para no expulsar a visitantes públicos
        if (!url.startsWith('/auth/me')) {
          window.location.assign(import.meta.env.BASE_URL + 'login')
        }
        return Promise.reject(errorRefresh)
      }
    }

    return Promise.reject(error)
  }
)