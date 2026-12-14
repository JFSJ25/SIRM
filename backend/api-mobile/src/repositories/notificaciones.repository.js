import { pool } from '../database/connection.js'

// Solo las de la app; las de canal "correo" las procesa la tarea de api-web

export const obtenerNotificacionesRepository = async (usuarioId) => {
  const resultado = await pool.query(
    `SELECT n.id, r.codigo AS reserva, n.asunto, n.contenido, n.leida_en, n.creada_en
     FROM notificaciones n
     LEFT JOIN reservas r ON r.id = n.reserva_id
     WHERE n.usuario_id = $1 AND n.canal = 'in_app'
     ORDER BY n.creada_en DESC, n.id DESC`,
    [usuarioId]
  )
  return resultado.rows
}

// coalesce conserva la primera fecha de lectura si se marca dos veces
export const marcarLeidaRepository = async (usuarioId, id) => {
  const resultado = await pool.query(
    `UPDATE notificaciones SET leida_en = coalesce(leida_en, now())
     WHERE id = $1 AND usuario_id = $2 AND canal = 'in_app'
     RETURNING id, asunto, contenido, leida_en, creada_en`,
    [id, usuarioId]
  )
  return resultado.rows[0]
}
