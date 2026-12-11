import { describe, it, expect } from 'vitest'
import { formatearNumeroPedido } from './utils/pedidos'

// PRUEBA FALLIDA INTENCIONAL (declarada en el README).
// Sirve para mostrar cómo Vitest informa un fallo y comprobar que la suite detecta
// resultados incorrectos. El número de pedido real tiene 4 dígitos (PED-0007);
// aquí se espera a propósito el formato incorrecto PED-007.
describe('Prueba fallida intencional', () => {
  it('espera un número de pedido con 3 dígitos (debe fallar a propósito)', () => {
    expect(formatearNumeroPedido(7)).toBe('PED-007')
  })
})