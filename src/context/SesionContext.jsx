import { createContext, useContext, useEffect, useState } from 'react'
import { iniciarSesionApi, obtenerMensajeError, obtenerSesionActualApi, cerrarSesionApi } from '../services/authService'
import { loginRequestDto } from '../dto/auth.dto'

const SesionContext = createContext(null)

function normalizarUsuario(datos) {
  if (!datos) return null
  const u = datos?.usuario ?? datos
  const rolDetectado = u?.rol ?? u?.tipo ?? ''
  const nombreDetectado = u?.nombres ?? u?.nombre ?? ''
  return {
    ...u,
    rol: rolDetectado,
    tipo: rolDetectado,
    nombres: nombreDetectado,
    nombre: nombreDetectado,
    correo: (u?.email || u?.correo || '').trim().toLowerCase(),
  }
}

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [verificandoSesion, setVerificandoSesion] = useState(true)

  useEffect(() => {
    let activo = true

    obtenerSesionActualApi()
      .then((data) => {
        if (!activo) return
        setUsuario(normalizarUsuario(data))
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
      const usuarioSesion = normalizarUsuario(respuesta)
      setUsuario({ ...usuarioSesion, correo: correo.trim().toLowerCase() })
      return true
    } catch (e) {
      if (e.response && e.response.status === 401) return false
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