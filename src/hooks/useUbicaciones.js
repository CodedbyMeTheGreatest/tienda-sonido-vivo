import { useEffect, useState } from 'react'
import { listarRegionesApi, listarComunasApi } from '../services/ubicacionApiService'

export default function useUbicaciones() {
  const [regiones, setRegiones] = useState([])
  const [comunas, setComunas] = useState([])
  const [cargadas, setCargadas] = useState(false)

  useEffect(() => {
    let activo = true
    Promise.all([listarRegionesApi(), listarComunasApi()])
      .then(([r, c]) => { if (activo) { setRegiones(r); setComunas(c) } })
      .catch((e) => console.error('Error al cargar ubicaciones:', e))
      .finally(() => { if (activo) setCargadas(true) })
    return () => { activo = false }
  }, [])

  return { regiones, comunas, cargadas }
}