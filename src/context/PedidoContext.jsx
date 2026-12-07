import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { useSesion } from './SesionContext'
import { listarPedidosApi, crearPedidoApi, cambiarEstadoApi, cancelarPedidoApi } from '../services/pedidoApiService'
import { obtenerMensajeError } from '../services/authService'

const PedidosContext = createContext(null)

export function PedidosProvider({ children }) {
  const { usuario } = useSesion()
  const [pedidos, setPedidos] = useState([])
  const [cargado, setCargado] = useState(false)
  const [error, setError] = useState('')

    useEffect(() => {
    setPedidos([])
    setCargado(false)
    setError('')
  }, [usuario?.id])

    const recargar = useCallback(async () => {
    setError('')
    try {
      setPedidos(await listarPedidosApi())
    } catch (e) {
      console.error(e)
      setError(obtenerMensajeError(e))
    } finally {
      setCargado(true)
    }
  }, [])

  async function crear(datos) {
    try{
      const nuevo = await crearPedidoApi(datos)
      await recargar()
      return nuevo
    } catch (e) {
      throw new Error(obtenerMensajeError(e))
    }
  }

  async function cambiarEstado(id, estado, seguimiento) {
    const pedidosAnteriores = pedidos;
    setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, estado } : p)));

    try {
      const actualizado = await cambiarEstadoApi(id, estado, seguimiento);
      setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, ...actualizado, estado } : p)));
    } catch (e) {
      setPedidos(pedidosAnteriores);
      throw new Error(obtenerMensajeError(e));
    }
  }

  async function cancelarPedido(id) {
    const pedidosAnteriores = pedidos;
    setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, estado: "Cancelado" } : p)));

    try {
      const actualizado = await cancelarPedidoApi(id);
      setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, ...actualizado, estado: "Cancelado" } : p)));
    } catch (e) {
      setPedidos(pedidosAnteriores);
      throw new Error(obtenerMensajeError(e));
    }
  }

  return (
    <PedidosContext.Provider value={{ pedidos, crear, cambiarEstado, recargar, cargado, error, cancelarPedido }}>
      {children}
    </PedidosContext.Provider>
  )
}

export function usePedidos() {
  const contexto = useContext(PedidosContext)
  if (!contexto) {
    throw new Error('usePedidos debe usarse dentro de un PedidosProvider')
  }
  return contexto
}