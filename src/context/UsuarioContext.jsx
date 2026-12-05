import { createContext, useContext, useState, useCallback } from 'react'
import { obtenerMensajeError } from '../services/authService'
import { listarUsuariosApi, crearUsuarioApi, actualizarUsuarioApi, desactivarUsuarioApi, activarUsuarioApi } from '../services/usuarioApiService'

const UsuariosContext = createContext(null)

export function UsuariosProvider({ children }) {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setUsuarios(await listarUsuariosApi())
    } catch (e) {
      setError(obtenerMensajeError(e))
    } finally {
      setCargando(false)
    }
  }, [])

  async function mutar(operacion) {
    try{
      await operacion()
    }catch(e){
      throw new Error(obtenerMensajeError(e))
    }
    await recargar()
  }

  const crear = (datos) => mutar(() => crearUsuarioApi(datos))
  const actualizar = (id, cambios) => mutar(() => actualizarUsuarioApi(id, cambios))
  const desactivar = (id) => mutar(() => desactivarUsuarioApi(id))
  const activar = (id) => mutar(() => activarUsuarioApi(id))
  
  return (
    <UsuariosContext.Provider value={{ usuarios, cargando, error, recargar, actualizar, desactivar, activar, crear }}>
      {children}
    </UsuariosContext.Provider>
  )
}

export function useUsuarios() {
  const contexto = useContext(UsuariosContext)
  if (!contexto) {
    throw new Error('useUsuarios debe usarse dentro de un UsuariosProvider')
  }
  return contexto
}