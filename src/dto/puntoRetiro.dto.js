export function puntoRetiroDesdeApi(p) {
  return {
    id: p.id,
    nombre: p.nombre,
    direccion: p.direccion,
    latitud: Number(p.latitud),
    longitud: Number(p.longitud),
    horario: p.horario ?? '',
    telefono: p.telefono ?? '',
    esTienda: Boolean(p.es_tienda),
  }
}