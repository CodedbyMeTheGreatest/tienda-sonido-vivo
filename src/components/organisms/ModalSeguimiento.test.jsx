import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ModalSeguimiento from './ModalSeguimiento'

function dibujar(props = {}) {
  const onConfirmar = vi.fn()
  const onHide = vi.fn()
  render(
    <ModalSeguimiento
      show
      onHide={onHide}
      pedido={{ numero: 'PED-0007' }}
      cargando={false}
      errorGlobal=""
      onConfirmar={onConfirmar}
      {...props}
    />,
  )
  return { onConfirmar, onHide }
}

describe('ModalSeguimiento', () => {
  it('muestra el número del pedido que se va a despachar', () => {
    dibujar()
    expect(screen.getByText(/Despachar pedido PED-0007/)).toBeInTheDocument()
  })

  it('muestra el error que llega del servidor', () => {
    dibujar({ errorGlobal: 'Seleccione una empresa de envío válida' })
    expect(screen.getByText('Seleccione una empresa de envío válida')).toBeInTheDocument()
  })

  it('no confirma y marca los dos campos si se envía vacío', async () => {
    const { onConfirmar } = dibujar()
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar despacho' }))
    expect(onConfirmar).not.toHaveBeenCalled()
    expect(screen.getByText('Seleccione una empresa de envío.')).toBeInTheDocument()
    expect(screen.getByText(/Entre 6 y 30 caracteres/)).toBeInTheDocument()
  })

  it('rechaza un código demasiado corto', async () => {
    const { onConfirmar } = dibujar()
    await userEvent.selectOptions(screen.getByLabelText('Empresa de envío'), 'Starken')
    await userEvent.type(screen.getByLabelText('Código de seguimiento'), 'ST-12')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar despacho' }))
    expect(onConfirmar).not.toHaveBeenCalled()
    expect(screen.getByText(/Entre 6 y 30 caracteres/)).toBeInTheDocument()
  })

  it('rechaza un código con caracteres no permitidos', async () => {
    const { onConfirmar } = dibujar()
    await userEvent.selectOptions(screen.getByLabelText('Empresa de envío'), 'Chilexpress')
    await userEvent.type(screen.getByLabelText('Código de seguimiento'), 'ABC 123 !!')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar despacho' }))
    expect(onConfirmar).not.toHaveBeenCalled()
  })

  it('confirma con empresa y código válidos, sin espacios sobrantes', async () => {
    const { onConfirmar } = dibujar()
    await userEvent.selectOptions(screen.getByLabelText('Empresa de envío'), 'Starken')
    await userEvent.type(screen.getByLabelText('Código de seguimiento'), '  ST123456789  ')
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar despacho' }))
    expect(onConfirmar).toHaveBeenCalledWith({ empresa: 'Starken', codigo: 'ST123456789' })
  })

  it('deshabilita el botón mientras se despacha', () => {
    dibujar({ cargando: true })
    expect(screen.getByRole('button', { name: 'Despachando...' })).toBeDisabled()
  })

  it('llama a onHide al cerrar', async () => {
    const { onHide } = dibujar()
    await userEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(onHide).toHaveBeenCalled()
  })
})