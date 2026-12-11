import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useCheckout from './useCheckout'
import { ENTREGA_DESPACHO, ENTREGA_RETIRO } from '../utils/pedidos'

const evento = (id, value) => ({ target: { id, value } })
const envio = () => ({ preventDefault: vi.fn() })

describe('useCheckout', () => {
  it('parte con despacho y la dirección inicial', () => {
    const { result } = renderHook(() => useCheckout('Av. Libertad 123', vi.fn()))
    expect(result.current.valores.tipoEntrega).toBe(ENTREGA_DESPACHO)
    expect(result.current.valores.direccion).toBe('Av. Libertad 123')
  })

  it('exige dirección en despacho a domicilio', () => {
    const alConfirmar = vi.fn()
    const { result } = renderHook(() => useCheckout('', alConfirmar))
    act(() => result.current.alEnviar(envio()))
    expect(result.current.errores.direccion).toBeTruthy()
    expect(alConfirmar).not.toHaveBeenCalled()
  })

  it('rechaza una dirección de más de 100 caracteres', () => {
    const alConfirmar = vi.fn()
    const { result } = renderHook(() => useCheckout('', alConfirmar))
    act(() => result.current.alCambiar(evento('direccion', 'a'.repeat(101))))
    act(() => result.current.alEnviar(envio()))
    expect(result.current.errores.direccion).toBeTruthy()
    expect(alConfirmar).not.toHaveBeenCalled()
  })

  it('confirma el despacho cuando la dirección es válida', () => {
    const alConfirmar = vi.fn()
    const { result } = renderHook(() => useCheckout('Av. Libertad 123', alConfirmar))
    act(() => result.current.alEnviar(envio()))
    expect(alConfirmar).toHaveBeenCalledTimes(1)
    expect(result.current.errores).toEqual({})
  })

  it('exige elegir un punto de retiro en retiro en tienda', () => {
    const alConfirmar = vi.fn()
    const { result } = renderHook(() => useCheckout('', alConfirmar))
    act(() => result.current.alCambiar(evento('tipoEntrega', ENTREGA_RETIRO)))
    act(() => result.current.alEnviar(envio()))
    expect(result.current.errores.puntoRetiro).toMatch(/punto de retiro/i)
    expect(alConfirmar).not.toHaveBeenCalled()
  })

  it('confirma el retiro cuando hay punto elegido, sin pedir dirección', () => {
    const alConfirmar = vi.fn()
    const { result } = renderHook(() => useCheckout('', alConfirmar))
    act(() => result.current.alCambiar(evento('tipoEntrega', ENTREGA_RETIRO)))
    act(() => result.current.alCambiar(evento('puntoRetiro', 'Tienda — Av. Valparaíso 1234')))
    act(() => result.current.alEnviar(envio()))
    expect(alConfirmar).toHaveBeenCalledWith(
      expect.objectContaining({ tipoEntrega: ENTREGA_RETIRO, puntoRetiro: 'Tienda — Av. Valparaíso 1234' }),
    )
  })

  it('limpia el error al corregir el campo', () => {
    const { result } = renderHook(() => useCheckout('', vi.fn()))
    act(() => result.current.alEnviar(envio()))
    expect(result.current.errores.direccion).toBeTruthy()
    act(() => result.current.alCambiar(evento('direccion', 'Av. 1')))
    expect(result.current.errores.direccion).toBeFalsy()
  })

  it('completa la dirección cuando llega tarde, sin pisar lo que el cliente escribió', () => {
    const { result, rerender } = renderHook(
      ({ dir }) => useCheckout(dir, vi.fn()),
      { initialProps: { dir: '' } },
    )
    rerender({ dir: 'Av. Perfil 5' })
    expect(result.current.valores.direccion).toBe('Av. Perfil 5')

    act(() => result.current.alCambiar(evento('direccion', 'Mi casa')))
    rerender({ dir: 'Otra dirección' })
    expect(result.current.valores.direccion).toBe('Mi casa')
  })
})