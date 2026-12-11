import { describe, it, expect } from 'vitest'
import { registroRequestDto, loginRequestDto } from './auth.dto'

describe('registroRequestDto', () => {
  const formulario = {
    run: ' 12345678k ', nombres: ' Camila ', apellidos: ' Rojas ', correo: ' Camila@Gmail.com ',
    contrasenia: '1234', direccion: ' Av. Libertad 450 ', comuna: '10',
  }

  it('normaliza los datos del formulario al cuerpo de la API', () => {
    expect(registroRequestDto(formulario)).toEqual({
      run: '12345678K', nombre: 'Camila', apellidos: 'Rojas', email: 'camila@gmail.com',
      password: '1234', direccion: 'Av. Libertad 450', comunaId: 10,
    })
  })

  it('envía null en dirección y comuna cuando no se completan', () => {
    const dto = registroRequestDto({ ...formulario, direccion: '  ', comuna: '' })
    expect(dto.direccion).toBeNull()
    expect(dto.comunaId).toBeNull()
  })
})

describe('loginRequestDto', () => {
  it('limpia espacios y pasa el correo a minúsculas', () => {
    expect(loginRequestDto('  Ana@Gmail.com ', '1234')).toEqual({ email: 'ana@gmail.com', password: '1234' })
  })
})