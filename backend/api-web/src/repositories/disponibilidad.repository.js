import { pool } from '../database/connection.js'

// Una fila por hora y zona con mesa libre, de todas las zonas
export const obtenerHorariosRepository = async (fecha, personas) => {
  const resultado = await pool.query(
    'SELECT hora, zona FROM fn_horarios_disponibles($1, $2)',
    [fecha, personas]
  )
  return resultado.rows
}

export const buscarZonaPorNombreRepository = async (nombre) => {
  const resultado = await pool.query(
    'SELECT id, nombre FROM zonas WHERE activa AND lower(nombre) = lower($1)',
    [nombre]
  )
  return resultado.rows[0]
}
