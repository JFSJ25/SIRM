import { pool } from '../database/connection.js'

export const obtenerFechasCerradasRepository = async () => {
  const resultado = await pool.query(
    "SELECT to_char(f.fecha, 'YYYY-MM-DD') AS fecha, f.motivo FROM fechas_cerradas f ORDER BY f.fecha"
  )
  return resultado.rows
}

export const crearFechaCerradaRepository = async (fecha, motivo) => {
  await pool.query('INSERT INTO fechas_cerradas (fecha, motivo) VALUES ($1, $2)', [fecha, motivo])
}

export const eliminarFechaCerradaRepository = async (fecha) => {
  const resultado = await pool.query('DELETE FROM fechas_cerradas WHERE fecha = $1', [fecha])
  return resultado.rowCount > 0
}

// mesa es null cuando el bloqueo es de todo el restaurante; sin horas es de día completo
export const obtenerBloqueosRepository = async () => {
  const resultado = await pool.query(
    `SELECT b.id, m.numero AS mesa,
            to_char(b.fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio, to_char(b.fecha_fin, 'YYYY-MM-DD') AS fecha_fin,
            to_char(b.hora_inicio, 'HH24:MI') AS hora_inicio, to_char(b.hora_fin, 'HH24:MI') AS hora_fin, b.motivo
     FROM bloqueos b
     LEFT JOIN mesas m ON m.id = b.mesa_id
     ORDER BY b.fecha_inicio, b.hora_inicio, b.id`
  )
  return resultado.rows
}

export const crearBloqueoRepository = async (actorId, bloqueo) => {
  const resultado = await pool.query(
    `INSERT INTO bloqueos (mesa_id, fecha_inicio, fecha_fin, hora_inicio, hora_fin, motivo, creado_por)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [bloqueo.mesaId, bloqueo.desde, bloqueo.hasta, bloqueo.horaInicio, bloqueo.horaFin, bloqueo.motivo, actorId]
  )
  return resultado.rows[0]
}

export const eliminarBloqueoRepository = async (id) => {
  const resultado = await pool.query('DELETE FROM bloqueos WHERE id = $1', [id])
  return resultado.rowCount > 0
}
