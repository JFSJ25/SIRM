import { buscarZonaPorNombreRepository, obtenerHorariosRepository } from '../repositories/disponibilidad.repository.js'

// Sin nombre es "sin preferencia" (null). Si la zona no existe devuelve undefined.
export const buscarZonaService = async (nombre) => {
  if (!nombre) return null
  return buscarZonaPorNombreRepository(nombre)
}

export const consultarDisponibilidadService = async (fecha, personas, zona) => {
  const filas = await obtenerHorariosRepository(fecha, personas)

  if (!zona) {
    // La misma hora puede estar libre en las dos zonas: se muestra una sola vez
    const horas = [...new Set(filas.map((fila) => fila.hora))]
    return { horarios: horas.map((hora) => ({ hora })), otra_zona: null }
  }

  const horarios = filas.filter((fila) => fila.zona === zona.nombre).map(({ hora }) => ({ hora }))
  // RF-11: si la zona pedida no tiene horarios, se informa si la otra tiene
  const otras = filas.filter((fila) => fila.zona !== zona.nombre)
  const sugerir = horarios.length === 0 && otras.length > 0
  return {
    horarios,
    otra_zona: sugerir ? { zona: otras[0].zona, horarios: otras.map(({ hora }) => ({ hora })) } : null
  }
}
