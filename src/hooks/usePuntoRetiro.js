import { useEffect, useState } from 'react'
import { listarPuntosRetiroApi } from '../services/puntoRetiroApiService'
import { obtenerMensajeError } from '../services/authService'

export default function usePuntosRetiro() {
  const [puntos, setPuntos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    listarPuntosRetiroApi()
      .then((p) => { if (activo) setPuntos(p) })
      .catch((e) => { if (activo) setError(obtenerMensajeError(e)) })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [])

  return { puntos, cargando, error }
}