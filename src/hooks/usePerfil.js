import { useEffect, useState } from 'react'
import { useSesion } from '../context/SesionContext'
import { obtenerMensajeError } from '../services/authService'
import { obtenerPerfilApi, actualizarPerfilApi, cambiarPasswordApi } from '../services/usuarioApiService'

export function usePerfil() {
  const { actualizarSesion } = useSesion()
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  useEffect(() => {
    let activo = true
    obtenerPerfilApi()
      .then((p) => activo && setPerfil(p))
      .catch((e) => activo && setError(obtenerMensajeError(e)))
      .finally(() => activo && setCargando(false))
    return () => { activo = false }
  }, [])

  async function guardar(valores) {
    setGuardando(true); setError(''); setExito('')
    try {
      const p = await actualizarPerfilApi(valores)
      setPerfil(p)
      actualizarSesion({ nombre: p.nombre, apellidos: p.apellidos, correo: p.correo })
      setExito('Perfil actualizado correctamente')
      return true
    } catch (e) {
      setError(obtenerMensajeError(e))
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarPassword(actual, nueva) {
    setGuardando(true); setError(''); setExito('')
    try {
      await cambiarPasswordApi(actual, nueva)
      setExito('Contraseña actualizada')
      return true
    } catch (e) {
      setError(obtenerMensajeError(e))
      return false
    } finally {
      setGuardando(false)
    }
  }

  return { perfil, cargando, guardando, error, exito, guardar, cambiarPassword }
}