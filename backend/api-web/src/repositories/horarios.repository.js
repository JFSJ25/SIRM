import { pool } from '../database/connection.js'

const COLUMNAS_TURNO = `id, nombre, to_char(hora_inicio, 'HH24:MI') AS hora_inicio,
  to_char(ultimo_ingreso, 'HH24:MI') AS ultimo_ingreso, personas_min, personas_max, activo`

// De lunes a domingo. En la base, 0 es domingo. Sin horas = cerrado
export const obtenerHorariosAtencionRepository = async () => {
  const resultado = await pool.query(
    `SELECT dia_semana, to_char(hora_apertura, 'HH24:MI') AS apertura, to_char(hora_cierre, 'HH24:MI') AS cierre
     FROM horarios_atencion
     ORDER BY (dia_semana + 6) % 7`
  )
  return resultado.rows
}

// Una sola sentencia: se guardan todos los días o ninguno
export const editarHorariosRepository = async (dias) => {
  await pool.query(
    `UPDATE horarios_atencion h
     SET hora_apertura = d.apertura, hora_cierre = d.cierre
     FROM jsonb_to_recordset($1::jsonb) AS d (dia_semana smallint, apertura time, cierre time)
     WHERE h.dia_semana = d.dia_semana`,
    [JSON.stringify(dias)]
  )
}

export const obtenerTurnosRepository = async () => {
  const resultado = await pool.query(`SELECT ${COLUMNAS_TURNO} FROM turnos_ingreso ORDER BY hora_inicio, personas_min`)
  return resultado.rows
}

export const crearTurnoRepository = async (turno) => {
  const resultado = await pool.query(
    `INSERT INTO turnos_ingreso (nombre, hora_inicio, ultimo_ingreso, personas_min, personas_max, activo)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNAS_TURNO}`,
    [turno.nombre, turno.horaInicio, turno.ultimoIngreso, turno.personasMin, turno.personasMax, turno.activo]
  )
  return resultado.rows[0]
}

export const editarTurnoRepository = async (id, turno) => {
  const resultado = await pool.query(
    `UPDATE turnos_ingreso
     SET nombre = $2, hora_inicio = $3, ultimo_ingreso = $4, personas_min = $5, personas_max = $6, activo = $7
     WHERE id = $1
     RETURNING ${COLUMNAS_TURNO}`,
    [id, turno.nombre, turno.horaInicio, turno.ultimoIngreso, turno.personasMin, turno.personasMax, turno.activo]
  )
  return resultado.rows[0]
}

export const eliminarTurnoRepository = async (id) => {
  const resultado = await pool.query('DELETE FROM turnos_ingreso WHERE id = $1', [id])
  return resultado.rowCount > 0
}
