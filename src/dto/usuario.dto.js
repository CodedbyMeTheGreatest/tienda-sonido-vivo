export function usuarioDesdeApi(datos) {
  if (!datos) return null
  const cuerpo = datos.data ?? datos
  const u = cuerpo.usuario ?? cuerpo
  if (!u || !u.id) return null

  return {
    id: u.id,
    run: u.run ?? '',
    nombres: u.nombres ?? u.nombre ?? '',
    apellidos: u.apellidos ?? '',
    correo: (u.email ?? u.correo ?? '').trim().toLowerCase(),
    rol: u.rol ?? u.tipo ?? '',
    fechaNacimiento: u.fecha_nacimiento ? String(u.fecha_nacimiento).slice(0, 10) : '',
    activo: u.activo ?? true,
  }
}

export function actualizarUsuarioDto(v) {
  return {
    nombre: v.nombres?.trim(),
    apellidos: v.apellidos?.trim(),
    email: v.correo?.trim().toLowerCase(),
    fechaNacimiento: v.fechaNacimiento || undefined,
    tipo: v.rol
  }
}

export function crearUsuarioDto(v) {
  return {
    run: v.run.trim().toUpperCase(),
    nombre: v.nombres.trim(),
    apellidos: v.apellidos.trim(),
    email: v.correo.trim().toLowerCase(),
    password: v.contrasena,
    tipo: v.rol
  }
}

export function perfilDesdeApi(p) {
  return {
    ...usuarioDesdeApi(p),
    direccion: p.direccion ?? '',
    telefono: p.telefono ?? '',
    comunaId: p.comuna_id ?? '',
  }
}

export function actualizarPerfilDto(v) {
  return {
    nombre: v.nombres.trim(),
    apellidos: v.apellidos.trim(),
    email: v.correo.trim().toLowerCase(),
    fechaNacimiento: v.fechaNacimiento || null,
    direccion: v.direccion?.trim() || null,
    telefono: v.telefono?.trim() || null,
    comunaId: v.comunaId ? Number(v.comunaId) : null,
  }
}