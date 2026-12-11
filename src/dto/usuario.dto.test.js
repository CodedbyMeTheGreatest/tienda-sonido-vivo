import { describe, it, expect } from 'vitest'
import {
  usuarioDesdeApi, crearUsuarioDto, actualizarUsuarioDto, perfilDesdeApi, actualizarPerfilDto,
} from './usuario.dto'

const usuarioApi = {
  id: 1, run: '123456785', nombre: 'Camila', apellidos: 'Rojas',
  email: 'Camila@Gmail.com', tipo: 'Cliente',
  fecha_nacimiento: '1999-05-20T00:00:00.000Z', activo: true,
}

describe('usuarioDesdeApi', () => {
  it('mapea los campos del backend al formato del frontend', () => {
    expect(usuarioDesdeApi(usuarioApi)).toEqual({
      id: 1, run: '123456785', nombres: 'Camila', apellidos: 'Rojas',
      correo: 'camila@gmail.com', rol: 'Cliente', fechaNacimiento: '1999-05-20', activo: true,
    })
  })

  it('acepta el usuario dentro de { usuario } o de { data }', () => {
    expect(usuarioDesdeApi({ usuario: usuarioApi }).id).toBe(1)
    expect(usuarioDesdeApi({ data: usuarioApi }).id).toBe(1)
  })

  it('devuelve null si no hay datos o falta el id', () => {
    expect(usuarioDesdeApi(null)).toBeNull()
    expect(usuarioDesdeApi({ nombre: 'Sin id' })).toBeNull()
  })

  it('usa valores por defecto para los datos opcionales', () => {
    const usuario = usuarioDesdeApi({ id: 5 })
    expect(usuario).toMatchObject({ run: '', nombres: '', apellidos: '', correo: '', rol: '', fechaNacimiento: '', activo: true })
  })
})

describe('crearUsuarioDto', () => {
  it('normaliza los datos del formulario al cuerpo de la API', () => {
    expect(crearUsuarioDto({
      run: ' 12345678k ', nombres: ' Camila ', apellidos: ' Rojas ',
      correo: ' Camila@Gmail.com ', contrasena: '1234', rol: 'Vendedor',
    })).toEqual({
      run: '12345678K', nombre: 'Camila', apellidos: 'Rojas',
      email: 'camila@gmail.com', password: '1234', tipo: 'Vendedor',
    })
  })
})

describe('actualizarUsuarioDto', () => {
  it('envía nombre, correo y rol, y omite la fecha vacía', () => {
    const dto = actualizarUsuarioDto({ nombres: ' Camila ', apellidos: ' Rojas ', correo: ' A@Gmail.com ', rol: 'Cliente' })
    expect(dto).toEqual({ nombre: 'Camila', apellidos: 'Rojas', email: 'a@gmail.com', tipo: 'Cliente' })
    expect(dto.fechaNacimiento).toBeUndefined()
  })
})

describe('perfilDesdeApi', () => {
  it('suma dirección, teléfono y comuna a los datos del usuario', () => {
    const perfil = perfilDesdeApi({ ...usuarioApi, direccion: 'Av. Libertad 450', telefono: '+56912345678', comuna_id: 5 })
    expect(perfil).toMatchObject({ correo: 'camila@gmail.com', direccion: 'Av. Libertad 450', telefono: '+56912345678', comunaId: 5 })
  })

  it('deja vacíos los datos de entrega que no existen (cuentas creadas desde el panel)', () => {
    const perfil = perfilDesdeApi(usuarioApi)
    expect(perfil).toMatchObject({ direccion: '', telefono: '', comunaId: '' })
  })
})

describe('actualizarPerfilDto', () => {
  it('normaliza los datos y nunca incluye el rol', () => {
    const dto = actualizarPerfilDto({
      nombres: ' Camila ', apellidos: ' Rojas ', correo: ' A@Gmail.com ',
      fechaNacimiento: '1999-05-20', direccion: ' Av. 1 ', telefono: ' +56912345678 ', comunaId: '5',
    })
    expect(dto).toEqual({
      nombre: 'Camila', apellidos: 'Rojas', email: 'a@gmail.com', fechaNacimiento: '1999-05-20',
      direccion: 'Av. 1', telefono: '+56912345678', comunaId: 5,
    })
    expect(dto).not.toHaveProperty('tipo')
    expect(dto).not.toHaveProperty('rol')
  })

  it('envía null en los datos opcionales vacíos', () => {
    const dto = actualizarPerfilDto({ nombres: 'Ana', apellidos: 'Díaz', correo: 'ana@gmail.com', fechaNacimiento: '', direccion: '  ', telefono: '', comunaId: '' })
    expect(dto).toMatchObject({ fechaNacimiento: null, direccion: null, telefono: null, comunaId: null })
  })
})