import { pool } from '../database/connection.js'

// Los cálculos están en las funciones fn_reporte_* de la base

export const reporteReservasRepository = async ({ desde, hasta, agrupar }) => {
  const resultado = await pool.query('SELECT * FROM fn_reporte_reservas($1, $2, $3)', [desde, hasta, agrupar])
  return resultado.rows
}

// porcentaje_ocupacion es numeric y pg lo entrega como texto: se convierte a número
export const reporteOcupacionRepository = async ({ desde, hasta }) => {
  const resultado = await pool.query(
    `SELECT franja, mesas_ocupadas, porcentaje_ocupacion::float8 AS porcentaje_ocupacion
     FROM fn_reporte_ocupacion($1, $2)`,
    [desde, hasta]
  )
  return resultado.rows
}

export const reporteCancelacionesRepository = async ({ desde, hasta }) => {
  const resultado = await pool.query('SELECT * FROM fn_reporte_cancelaciones($1, $2)', [desde, hasta])
  return resultado.rows
}

// Los 200 más recientes que cumplan los filtros; null = sin filtro
export const obtenerAuditoriaRepository = async ({ reserva, usuario, desde, hasta }) => {
  const resultado = await pool.query(
    `SELECT v.id, v.fecha, v.hora, v.actor, v.accion, v.referencia AS reserva, a.valor_anterior, a.valor_nuevo
     FROM v_auditoria_detalle v
     JOIN auditoria a ON a.id = v.id_orden
     WHERE ($1::text IS NULL OR v.referencia ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR v.actor ILIKE '%' || $2 || '%')
       AND ($3::date IS NULL OR v.fecha::date >= $3)
       AND ($4::date IS NULL OR v.fecha::date <= $4)
     ORDER BY v.id_orden DESC
     LIMIT 200`,
    [reserva, usuario, desde, hasta]
  )
  return resultado.rows
}
