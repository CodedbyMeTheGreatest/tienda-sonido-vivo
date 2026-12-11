import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Comprobante from './Comprobante'

const pedidoBase = {
  id: 7,
  numero: 'PED-0007',
  fecha: '2026-12-07T16:29:00.000Z',
  estado: 'En preparación',
  clienteNombre: 'Ana Pérez',
  clienteEmail: 'ana@gmail.com',
  entrega: { tipo: 'Despacho a domicilio', direccion: 'Av. Libertad 123', puntoRetiro: null },
  items: [
    { codigo: 'GT-001', nombre: 'Guitarra', cantidad: 2, precio: 10000 },
    { codigo: 'CB-002', nombre: 'Cable', cantidad: 1, precio: 25000 },
  ],
  total: 45000,
  seguimiento: null,
  historial: [{ estado: 'En preparación', fecha: '2026-12-07T16:29:00.000Z', por: 'Cliente' }],
}

const puntoRetiro = {
  id: 2, nombre: 'Punto Reñaca', direccion: 'Av. Borgoño 14500', latitud: -32.961, longitud: -71.549,
}

function dibujar(pedido = pedidoBase, props = {}) {
  render(
    <MemoryRouter>
      <Comprobante pedido={pedido} {...props} />
    </MemoryRouter>,
  )
}

describe('Comprobante', () => {
  afterEach(() => vi.restoreAllMocks())

  it('muestra el número, la fecha, el cliente y el detalle de la compra', () => {
    dibujar()
    expect(screen.getByRole('heading', { name: 'Comprobante PED-0007' })).toBeInTheDocument()
    expect(screen.getByText(/diciembre de 2026/)).toBeInTheDocument()
    expect(screen.getByText(/Ana Pérez/)).toBeInTheDocument()
    expect(screen.getByText('2 × Guitarra')).toBeInTheDocument()
    expect(screen.getByText('1 × Cable')).toBeInTheDocument()
  })

  it('muestra el total del pedido', () => {
    dibujar()
    const total = screen.getByText('Total:').parentElement
    expect(within(total).getByText(/45\.000/)).toBeInTheDocument()
  })

  it('en despacho muestra la dirección y no ofrece "Cómo llegar"', () => {
    dibujar()
    expect(screen.getByText(/Av\. Libertad 123/)).toBeInTheDocument()
    expect(screen.queryByText(/Cómo llegar/)).not.toBeInTheDocument()
  })

  it('en retiro muestra el punto elegido y un enlace con sus coordenadas', () => {
    dibujar({ ...pedidoBase, entrega: { tipo: 'Retiro en tienda', direccion: '', puntoRetiro } })
    expect(screen.getByText(/Punto Reñaca, Av\. Borgoño 14500/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cómo llegar' }))
      .toHaveAttribute('href', expect.stringContaining('destination=-32.961,-71.549'))
  })

  it('en un retiro antiguo, sin punto, lleva a la página de ubicación', () => {
    dibujar({ ...pedidoBase, entrega: { tipo: 'Retiro en tienda', direccion: '', puntoRetiro: null } })
    expect(screen.getByRole('link', { name: 'Ver cómo llegar' })).toHaveAttribute('href', '/ubicacion')
  })

  it('no muestra la fila de cliente si el pedido no la trae', () => {
    dibujar({ ...pedidoBase, clienteNombre: null })
    expect(screen.queryByText('Cliente', { selector: 'dt' })).not.toBeInTheDocument()
  })

  it('avisa que el código de seguimiento llegará al despachar', () => {
    dibujar()
    expect(screen.getByText(/estará disponible cuando despachemos/)).toBeInTheDocument()
  })

  it('muestra la empresa y el código cuando el pedido fue despachado', () => {
    dibujar({
      ...pedidoBase,
      estado: 'Despachado',
      seguimiento: { empresa: 'Starken', codigo: 'ST123456789' },
    })
    expect(screen.getByText('Starken')).toBeInTheDocument()
    expect(screen.getByText('ST123456789')).toBeInTheDocument()
  })

  it('muestra el historial de estados', () => {
    dibujar()
    expect(screen.getByRole('heading', { name: 'Historial del pedido' })).toBeInTheDocument()
    expect(screen.getByText(/· Cliente/)).toBeInTheDocument()
  })

  it('permite imprimir el comprobante', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
    dibujar()
    await userEvent.click(screen.getByRole('button', { name: 'Imprimir o guardar como PDF' }))
    expect(imprimir).toHaveBeenCalledTimes(1)
  })

  it('oculta el botón de imprimir cuando se indica', () => {
    dibujar(pedidoBase, { mostrarImprimir: false })
    expect(screen.queryByRole('button', { name: /Imprimir/ })).not.toBeInTheDocument()
  })
})