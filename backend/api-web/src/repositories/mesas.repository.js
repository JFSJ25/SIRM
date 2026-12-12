import { pool } from '../database/connection.js'

export const obtenerZonasRepository = async () => {
  const resultado = await pool.query('SELECT id, nombre FROM zonas WHERE activa ORDER BY id')
  return resultado.rows
}

export const obtenerMesasRepository = async () => {
  const resultado = await pool.query(
    `SELECT m.id, m.numero, m.capacidad, z.nombre AS zona, m.activa
     FROM mesas m
     JOIN zonas z ON z.id = m.zona_id
     ORDER BY m.numero`
  )
  return resultado.rows
}

export const crearMesaRepository = async ({ numero, capacidad, zonaId }) => {
  const resultado = await pool.query(
    'INSERT INTO mesas (numero, capacidad, zona_id) VALUES ($1, $2, $3) RETURNING id, numero, capacidad, activa',
    [numero, capacidad, zonaId]
  )
  return resultado.rows[0]
}

export const editarMesaRepository = async (id, { numero, capacidad, zonaId }) => {
  await pool.query('SELECT sp_editar_mesa($1, $2, $3, $4)', [id, numero, capacidad, zonaId])
}

export const cambiarEstadoMesaRepository = async (id, activa) => {
  const resultado = await pool.query(
    'UPDATE mesas SET activa = $2 WHERE id = $1 RETURNING id, numero, capacidad, activa',
    [id, activa]
  )
  return resultado.rows[0]
}

// La llave foránea de reservas impide borrar una mesa que tiene alguna (RF-44)
export const eliminarMesaRepository = async (id) => {
  const resultado = await pool.query('DELETE FROM mesas WHERE id = $1', [id])
  return resultado.rowCount > 0
}

// Reservas futuras de una mesa (null = todo el restaurante), en un rango de fechas y horas opcional (RF-45)
export const obtenerReservasAfectadasRepository = async ({ mesaId, desde, hasta, horaInicio, horaFin }) => {
  const resultado = await pool.query(
    'SELECT * FROM fn_reservas_futuras_mesa($1, $2, $3, $4, $5)',
    [mesaId, desde, hasta, horaInicio, horaFin]
  )
  return resultado.rows
}
