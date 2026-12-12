import { pool } from '../database/connection.js'

// Correos de la tabla notificaciones. Los de la app están en notificaciones.repository.js

// Las reservas que deben recordarse las decide la base (RF-29)
export const encolarRecordatoriosRepository = async () => {
  await pool.query('SELECT fn_encolar_recordatorios()')
}

// Los pendientes y los fallidos que ya toca reintentar.
// "vence" es la hora de la reserva en segundos, como la pide el token del recordatorio.
export const obtenerCorreosPorEnviarRepository = async () => {
  const resultado = await pool.query(
    `SELECT n.id, n.destinatario, n.asunto, n.contenido, r.codigo, r.usuario_id AS cliente,
            extract(epoch FROM (r.fecha + r.hora_inicio) AT TIME ZONE (fn_config('zona_horaria') #>> '{}'))::float AS vence
     FROM notificaciones n
     JOIN reservas r ON r.id = n.reserva_id
     WHERE n.canal = 'correo'
       AND (n.estado = 'pendiente' OR (n.estado = 'fallida' AND n.proximo_intento_en <= now()))
     ORDER BY n.id`
  )
  return resultado.rows
}

export const marcarCorreoEnviadoRepository = async (id) => {
  await pool.query(
    `UPDATE notificaciones
     SET estado = 'enviada', intentos = intentos + 1, enviada_en = now(), proximo_intento_en = NULL
     WHERE id = $1`,
    [id]
  )
}

// Al llegar al máximo de intentos no se programa otro: el correo queda fallido
export const marcarCorreoFallidoRepository = async (id) => {
  await pool.query(
    `UPDATE notificaciones
     SET estado = 'fallida', intentos = intentos + 1,
         proximo_intento_en = CASE WHEN intentos + 1 < fn_config('correo_maximo_intentos')::integer
           THEN now() + fn_config('correo_minutos_entre_intentos')::integer * interval '1 minute' END
     WHERE id = $1`,
    [id]
  )
}
