import { createContext, useContext, useEffect, useState } from 'react'
import { iniciarSesionApi, obtenerMensajeError, obtenerSesionActualApi, cerrarSesionApi } from '../services/authService'
import { loginRequestDto, sesionDesdeRespuesta } from '../dto/auth.dto'
import { TOKEN_KEY } from '../services/api'

const SESION_KEY = 'sv_sesion'
const SesionContext = createContext(null)

function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(SESION_KEY))
  } catch {
    return null
  }
}

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesion)
  const [verificandoSesion, setVerificandoSesion] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  function limpiarAlmacenamiento() {
    localStorage.removeItem(SESION_KEY)
    localStorage.removeItem(TOKEN_KEY)
    setUsuario(null)
  }

  useEffect(() => {
    let activo = true
    const token = localStorage.getItem(TOKEN_KEY)

    if (!token) {
      limpiarAlmacenamiento()
      setVerificandoSesion(false)
      return
    }

    setVerificandoSesion(true)
    obtenerSesionActualApi()
      .then((data) => {
        if (!activo) return
        const datosUsuario = data?.usuario ?? data
        const usuarioActualizado = {
          ...leerSesion(),
          ...datosUsuario,
          correo: (datosUsuario?.email || datosUsuario?.correo || '').trim().toLowerCase(),
        }
        localStorage.setItem(SESION_KEY, JSON.stringify(usuarioActualizado))
        setUsuario(usuarioActualizado)
      })
      .catch(() => {
        if (!activo) return
        limpiarAlmacenamiento()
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
      const sesion = sesionDesdeRespuesta(respuesta)
      const usuarioSesion = { ...sesion.usuario, correo: correo.trim().toLowerCase() }

      localStorage.setItem(TOKEN_KEY, sesion.token)
      localStorage.setItem(SESION_KEY, JSON.stringify(usuarioSesion))
      setUsuario(usuarioSesion)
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
      
    }
    limpiarAlmacenamiento()
  }

  function actualizarSesion(cambios) {
    const nuevo = { ...usuario, ...cambios }
    localStorage.setItem(SESION_KEY, JSON.stringify(nuevo))
    setUsuario(nuevo)
  }

  if(verificandoSesion) {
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