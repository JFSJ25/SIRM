import { pool } from '../database/connection.js'

// Las reglas de negocio están en estas funciones de la base (backend/schemas/schema.sql):
// la app y la web llaman a las mismas, así que dan el mismo resultado (RNF-23)

export const obtenerReservasClienteRepository = async (usuarioId) => {
  const resultado = await pool.query('SELECT * FROM fn_reservas_usuario($1)', [usuarioId])
  return resultado.rows
}

// fn_buscar_reserva falla con NO_ENCONTRADA si la reserva es de otro cliente
export const buscarReservaRepository = async (usuarioId, codigo) => {
  const resultado = await pool.query(
    "SELECT fn_reserva_json(r.id) AS reserva FROM fn_buscar_reserva($1, $2, 'cliente') r",
    [codigo, usuarioId]
  )
  return resultado.rows[0].reserva
}

export const crearReservaRepository = async (usuarioId, datos) => {
  const resultado = await pool.query(
    'SELECT sp_crear_reserva_cliente($1, $2, $3, $4, $5, $6) AS reserva',
    [usuarioId, datos.fecha, datos.hora, datos.personas, datos.zonaId, datos.observaciones]
  )
  return resultado.rows[0].reserva
}

export const modificarReservaRepository = async (usuarioId, codigo, datos) => {
  const resultado = await pool.query(
    'SELECT sp_modificar_reserva($1, $2, $3, $4, $5, $6) AS reserva',
    [usuarioId, codigo, datos.fecha, datos.hora, datos.personas, datos.zonaId]
  )
  return resultado.rows[0].reserva
}

export const cancelarReservaRepository = async (usuarioId, codigo) => {
  const resultado = await pool.query('SELECT sp_cancelar_reserva($1, $2) AS reserva', [usuarioId, codigo])
  return resultado.rows[0].reserva
}
