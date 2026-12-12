// Reglas donde el dato pedido es válido, pero choca con el estado actual
// (mesa ocupada, plazo vencido, límite de reservas...): responden 409.
// Las demás reglas responden 400.
const REGLAS_DE_CONFLICTO = [
  'RN-01', 'RN-08', 'RN-11', 'RN-13', 'RN-15', 'RN-16', 'RN-18', 'RN-20', 'RN-25', 'RF-07', 'RF-42'
]

// Errores de PostgreSQL por un dato con formato imposible: texto muy largo,
// número fuera de rango, fecha inexistente (31 de febrero)...
const ERRORES_DE_FORMATO = ['22001', '22003', '22007', '22008', '22P02']

// Datos que no se pueden repetir, por el nombre de su restricción en la base
const MENSAJES_DE_REPETIDO = {
  usuarios_correo_lower_unique: 'Ya existe una cuenta con ese correo',
  mesas_numero_key: 'Ya existe una mesa con ese número',
  fechas_cerradas_pkey: 'Esa fecha ya está cerrada'
}

// Otra tabla usa ese registro. Desde PostgreSQL 18, las llaves ON DELETE RESTRICT dan 23001
export const esErrorDeRelacion = (error) => ['23503', '23001'].includes(error.code)

// RF-45: avisa qué reservas quedan afectadas, sin hacer todavía el cambio
export const advertirReservas = (res, reservas) => res.status(409).json({
  mensaje: reservas.length === 1
    ? 'Este cambio afecta a 1 reserva futura, que no se cancela sola'
    : `Este cambio afecta a ${reservas.length} reservas futuras, que no se cancelan solas`,
  total: reservas.length,
  reservas
})

const estadoDeRegla = (regla) => {
  if (regla === 'NO_ENCONTRADA') return 404
  return REGLAS_DE_CONFLICTO.includes(regla) ? 409 : 400
}

// Traduce un error de PostgreSQL a una respuesta HTTP
export const responderError = (res, error, mensajePorDefecto) => {
  // P0001: regla de negocio. La función de la base trae el mensaje y, en detail, el código
  if (error.code === 'P0001') {
    return res.status(estadoDeRegla(error.detail)).json({ mensaje: error.message })
  }
  if (error.code === '23P01') {
    return res.status(409).json({ mensaje: 'La mesa ya no está disponible en ese horario' })
  }
  if (error.code === '23505') {
    const mensaje = MENSAJES_DE_REPETIDO[error.constraint] ?? 'Ya existe un registro con esos datos'
    return res.status(409).json({ mensaje })
  }
  if (esErrorDeRelacion(error)) {
    return res.status(409).json({ mensaje: 'El registro está relacionado con otros datos' })
  }
  // Restricción CHECK de la tabla
  if (error.code === '23514') {
    return res.status(400).json({ mensaje: 'Algún valor está fuera del rango permitido' })
  }
  if (ERRORES_DE_FORMATO.includes(error.code)) {
    return res.status(400).json({ mensaje: 'Algún dato tiene un formato no válido' })
  }

  // Cualquier otro: el detalle solo va a la consola
  console.error(error)
  return res.status(500).json({ mensaje: mensajePorDefecto })
}
