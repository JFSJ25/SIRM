import { pool } from '../database/connection.js'

// El hash de la contraseña solo lo devuelven las consultas que lo necesitan para compararlo

export const crearUsuarioRepository = async ({ nombre, correo, telefono, contrasenaHash, rol }) => {
  const resultado = await pool.query(
    `INSERT INTO usuarios (nombre, correo, telefono, contrasena_hash, rol)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nombre, correo, telefono, rol, estado, creado_en`,
    [nombre, correo, telefono, contrasenaHash, rol]
  )
  return resultado.rows[0]
}

export const buscarUsuarioPorIdRepository = async (id) => {
  const resultado = await pool.query(
    'SELECT id, nombre, correo, telefono, rol, estado, creado_en FROM usuarios WHERE id = $1',
    [id]
  )
  return resultado.rows[0]
}

// minutos_espera: los que faltan de la pausa por contraseñas incorrectas, o null si puede ingresar (RNF-41)
export const buscarUsuarioPorCorreoRepository = async (correo) => {
  const resultado = await pool.query(
    `SELECT id, nombre, correo, telefono, rol, estado, creado_en, contrasena_hash,
            CASE WHEN bloqueado_hasta > now()
                 THEN ceil(extract(epoch FROM bloqueado_hasta - now()) / 60)::integer END AS minutos_espera
     FROM usuarios WHERE lower(correo) = lower($1)`,
    [correo]
  )
  return resultado.rows[0]
}

export const registrarIngresoRepository = async (id, correcto) => {
  await pool.query('SELECT fn_registrar_ingreso($1, $2)', [id, correcto])
}

export const buscarHashRepository = async (id) => {
  const resultado = await pool.query('SELECT contrasena_hash FROM usuarios WHERE id = $1', [id])
  return resultado.rows[0].contrasena_hash
}

export const actualizarPerfilRepository = async (id, { nombre, telefono }) => {
  const resultado = await pool.query(
    `UPDATE usuarios SET nombre = $2, telefono = $3 WHERE id = $1
     RETURNING id, nombre, correo, telefono, rol, estado, creado_en`,
    [id, nombre, telefono]
  )
  return resultado.rows[0]
}

export const actualizarHashRepository = async (id, contrasenaHash) => {
  await pool.query('UPDATE usuarios SET contrasena_hash = $2 WHERE id = $1', [id, contrasenaHash])
}

export const eliminarCuentaRepository = async (id) => {
  await pool.query('CALL sp_eliminar_cuenta($1)', [id])
}

export const obtenerPersonalRepository = async () => {
  const resultado = await pool.query(
    "SELECT id, nombre, correo, estado FROM usuarios WHERE rol = 'personal' ORDER BY nombre"
  )
  return resultado.rows
}

// Con contrasenaHash null conserva la contraseña actual; una nueva quita la pausa del ingreso (RNF-41)
export const editarPersonalRepository = async (id, { nombre, correo, contrasenaHash }) => {
  const resultado = await pool.query(
    `UPDATE usuarios SET nombre = $2, correo = $3, contrasena_hash = coalesce($4, contrasena_hash),
       intentos_fallidos = CASE WHEN $4::text IS NULL THEN intentos_fallidos ELSE 0 END,
       bloqueado_hasta = CASE WHEN $4::text IS NULL THEN bloqueado_hasta END
     WHERE id = $1 AND rol = 'personal'
     RETURNING id, nombre, correo, estado`,
    [id, nombre, correo, contrasenaHash]
  )
  return resultado.rows[0]
}

// Nunca la de un administrador (se quedaría sin acceso) ni una cuenta que el cliente eliminó (RF-07)
export const cambiarEstadoUsuarioRepository = async (id, estado) => {
  const resultado = await pool.query(
    `UPDATE usuarios SET estado = $2
     WHERE id = $1 AND rol <> 'administrador' AND contrasena_hash <> 'eliminada'
     RETURNING id, nombre, estado`,
    [id, estado]
  )
  return resultado.rows[0]
}

// Las mismas cuentas que cambiarEstadoUsuarioRepository: clientes y personal que no se eliminaron.
// También quita la pausa del ingreso (RNF-41)
export const restablecerContrasenaRepository = async (id, contrasenaHash) => {
  const resultado = await pool.query(
    `UPDATE usuarios SET contrasena_hash = $2, intentos_fallidos = 0, bloqueado_hasta = NULL
     WHERE id = $1 AND rol <> 'administrador' AND contrasena_hash <> 'eliminada'
     RETURNING id, nombre, correo, rol`,
    [id, contrasenaHash]
  )
  return resultado.rows[0]
}
