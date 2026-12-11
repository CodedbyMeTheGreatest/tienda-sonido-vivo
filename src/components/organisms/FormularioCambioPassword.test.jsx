import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioCambioPassword from './FormularioCambioPassword'

function dibujar(resultado = true) {
  const onSubmit = vi.fn().mockResolvedValue(resultado)
  render(<FormularioCambioPassword guardando={false} onSubmit={onSubmit} />)
  return { onSubmit }
}

async function completar(actual, nueva, confirmar) {
  await userEvent.type(screen.getByLabelText('Contraseña actual'), actual)
  await userEvent.type(screen.getByLabelText('Nueva contraseña'), nueva)
  await userEvent.type(screen.getByLabelText('Confirmar nueva contraseña'), confirmar)
}

describe('FormularioCambioPassword', () => {
  it('no envía y marca los campos si se deja vacío', async () => {
    const { onSubmit } = dibujar()
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ingrese su contraseña actual.')).toBeInTheDocument()
  })

  it('rechaza una contraseña nueva demasiado corta', async () => {
    dibujar()
    await userEvent.type(screen.getByLabelText('Nueva contraseña'), 'abc')
    expect(screen.getByText('La contraseña debe tener entre 4 y 64 caracteres.')).toBeInTheDocument()
  })

  it('avisa cuando la confirmación no coincide', async () => {
    dibujar()
    await completar('1234', 'nueva-clave', 'otra-clave')
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  })

  it('envía la contraseña actual y la nueva cuando todo es válido', async () => {
    const { onSubmit } = dibujar()
    await completar('1234', 'nueva-clave', 'nueva-clave')
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    expect(onSubmit).toHaveBeenCalledWith('1234', 'nueva-clave')
  })

  it('vacía los campos después de un cambio exitoso', async () => {
    dibujar(true)
    await completar('1234', 'nueva-clave', 'nueva-clave')
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    await waitFor(() => expect(screen.getByLabelText('Contraseña actual')).toHaveValue(''))
  })

  it('conserva lo escrito si el servidor rechaza el cambio', async () => {
    dibujar(false)
    await completar('mala', 'nueva-clave', 'nueva-clave')
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    expect(screen.getByLabelText('Contraseña actual')).toHaveValue('mala')
  })
})