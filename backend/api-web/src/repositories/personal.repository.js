import { pool } from '../database/connection.js'

// Las reglas de negocio están en estas funciones de la base (backend/schemas/schema.sql)

export const obtenerReservasRepository = async ({ fecha, estado, zona, cliente }) => {
  const resultado = await pool.query('SELECT * FROM fn_listar_reservas($1, $2, $3, $4)', [fecha, estado, zona, cliente])
  return resultado.rows
}

export const obtenerResumenDiaRepository = async () => {
  const resultado = await pool.query('SELECT * FROM v_resumen_diario')
  return resultado.rows[0]
}

export const obtenerCuadriculaRepository = async (fecha) => {
  const resultado = await pool.query('SELECT * FROM fn_cuadricula_mesas($1)', [fecha])
  return resultado.rows
}

export const obtenerAlertasRepository = async () => {
  const resultado = await pool.query('SELECT * FROM fn_alertas_inasistencia()')
  return resultado.rows
}

export const obtenerReservasPorReubicarRepository = async () => {
  const resultado = await pool.query('SELECT * FROM fn_reservas_por_reubicar()')
  return resultado.rows
}

// Busca por nombre, teléfono o correo, pero no devuelve el correo: el personal no lo necesita para atender.
// Las cuentas eliminadas por el cliente (RF-07) no aparecen.
// El correo solo lo ve el administrador (RNF-06): para el personal llega null
export const buscarClientesRepository = async (busqueda, conCorreo) => {
  const resultado = await pool.query(
    `SELECT id, nombre, telefono, estado, CASE WHEN $2 THEN correo END AS correo
     FROM usuarios
     WHERE rol = 'cliente' AND contrasena_hash <> 'eliminada'
       AND concat_ws(' ', nombre, telefono, correo) ILIKE '%' || $1 || '%'
     ORDER BY nombre`,
    [busqueda, conCorreo]
  )
  return resultado.rows
}

export const crearReservaPersonalRepository = async (actorId, datos) => {
  const resultado = await pool.query(
    'SELECT sp_crear_reserva_personal($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) AS reserva',
    [
      actorId, datos.clienteId, datos.nombre, datos.telefono, datos.fecha, datos.hora,
      datos.personas, datos.zonaId, datos.observaciones, datos.origen
    ]
  )
  return resultado.rows[0].reserva
}

export const cambiarEstadoRepository = async (actorId, codigo, estado, motivo) => {
  const resultado = await pool.query(
    'SELECT sp_actualizar_estado_reserva($1, $2, $3, $4) AS reserva',
    [actorId, codigo, estado, motivo]
  )
  return resultado.rows[0].reserva
}

// Mesas a las que se puede mover la reserva: sin contar la que ya tiene
export const obtenerMesasDisponiblesRepository = async (actorId, codigo) => {
  const resultado = await pool.query(
    `SELECT l.mesa_id AS id, l.numero, l.capacidad, z.nombre AS zona
     FROM fn_buscar_reserva($1, $2, 'personal') r
     CROSS JOIN LATERAL fn_mesas_libres(
       r.fecha, r.hora_inicio, r.hora_fin, r.numero_personas, r.zona_preferida_id, r.id) l
     JOIN zonas z ON z.id = l.zona_id
     WHERE l.mesa_id <> r.mesa_id
     ORDER BY l.capacidad, l.numero`,
    [codigo, actorId]
  )
  return resultado.rows
}

export const reasignarMesaRepository = async (actorId, codigo, mesaId) => {
  const resultado = await pool.query('SELECT sp_reasignar_mesa($1, $2, $3) AS reserva', [actorId, codigo, mesaId])
  return resultado.rows[0].reserva
}
