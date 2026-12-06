import { createContext, useContext, useEffect, useState } from 'react'
import { iniciarSesionApi, obtenerMensajeError, obtenerSesionActualApi, cerrarSesionApi } from '../services/authService'
import { loginRequestDto } from '../dto/auth.dto'
import { usuarioDesdeApi } from '../dto/usuario.dto'

const SesionContext = createContext(null)

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [verificandoSesion, setVerificandoSesion] = useState(true)

  useEffect(() => {
    let activo = true

    obtenerSesionActualApi()
      .then((data) => {
        if (!activo) return
        setUsuario(usuarioDesdeApi(data))
      })
      .catch(() => {
        if (!activo) return
        setUsuario(null)
      })
      .finally(() => {
        if (activo) setVerificandoSesion(false)
      })

    return () => {
      activo = false
    }
  }, [])

  async function iniciarSesion(correo, contrasena) {
    try {
      const respuesta = await iniciarSesionApi(loginRequestDto(correo, contrasena))
      const usuarioSesion = usuarioDesdeApi(respuesta)
      setUsuario({ ...usuarioSesion, correo: usuarioSesion.correo || correo.trim().toLowerCase(),})
      return true
    } catch (e) {
      if (e.response?.status === 401) return false
      throw new Error(obtenerMensajeError(e))
    }
  }

  async function cerrarSesion() {
    try {
      await cerrarSesionApi()
    } catch {
      // Aunque falle la red, limpiamos el estado local
    }
    setUsuario(null)
  }

  function actualizarSesion(cambios) {
    setUsuario((prev) => (prev ? { ...prev, ...cambios } : null))
  }

  if (verificandoSesion) {
    return (
      <div className="verificando-sesion" role="status" aria-live="polite">
        Verificando sesión...
      </div>
    )
  }

  return (
    <SesionContext.Provider value={{ usuario, iniciarSesion, cerrarSesion, actualizarSesion }}>
      {children}
    </SesionContext.Provider>
  )
}

export function useSesion() {
  const contexto = useContext(SesionContext)
  if (!contexto) {
    throw new Error('useSesion debe usarse dentro de un SesionProvider')
  }
  return contexto
}