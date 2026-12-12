// Apoyo para las pruebas: base propia recreada desde schema.sql y reloj fijo.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import dotenv from 'dotenv'
import pg from 'pg'

const carpeta = path.join(import.meta.dirname, '..')
dotenv.config({ path: path.join(carpeta, '.env'), quiet: true })

const base = process.env.DB_DATABASE_PRUEBAS ?? ''
if (!/^[a-z0-9_]+_pruebas$/.test(base)) {
  throw new Error('DB_DATABASE_PRUEBAS debe terminar en "_pruebas": las pruebas borran y recrean esa base')
}

const conexion = {
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT)
}

// Miércoles 10 de marzo de 2027, 10:00. El lunes siguiente es 15.
export const AHORA = '2027-03-10 10:00'
export const MIERCOLES = '2027-03-10'
export const JUEVES = '2027-03-11'
export const VIERNES = '2027-03-12'
export const LUNES = '2027-03-15'
export const INTERIOR = 1
export const TERRAZA = 2

export const leerSql = (archivo) => readFile(path.join(carpeta, archivo), 'utf8')

// Recrea la base. Con relojFijo reemplaza fn_ahora_local() solo en la base de pruebas.
export const crearBase = async ({ relojFijo = true } = {}) => {
  const servidor = new pg.Client({ ...conexion, database: 'postgres' })
  await servidor.connect()
  await servidor.query(`DROP DATABASE IF EXISTS ${base} WITH (FORCE)`)
  await servidor.query(`CREATE DATABASE ${base} TEMPLATE template0`)
  await servidor.end()

  const duenio = new pg.Pool({ ...conexion, database: base })
  await duenio.query(await leerSql('schema.sql'))
  if (relojFijo) {
    await duenio.query(`
      CREATE OR REPLACE FUNCTION fn_ahora_local() RETURNS timestamp LANGUAGE sql STABLE AS $$
        SELECT coalesce(nullif(current_setting('sirm.ahora_prueba', true), ''), '${AHORA}')::timestamp
      $$`)
  }
  // Las pruebas actúan con los permisos de sirm_app, igual que las APIs
  const pool = new pg.Pool({ ...conexion, database: base, max: 15, options: '-c role=sirm_app' })
  return {
    pool,
    duenio,
    cerrar: async () => {
      await pool.end()
      await duenio.end()
    }
  }
}

// Ejecuta la prueba en una transacción que siempre se deshace
export const enTransaccion = (obtenerPool, prueba) => async () => {
  const bd = await obtenerPool().connect()
  try {
    await bd.query('BEGIN')
    await prueba(bd)
  } finally {
    await bd.query('ROLLBACK')
    bd.release()
  }
}

export const fijarHora = (bd, momento) => bd.query("SELECT set_config('sirm.ahora_prueba', $1, true)", [momento])

let contador = 0
export const crearUsuario = async (bd, rol = 'cliente') => {
  contador += 1
  const { rows } = await bd.query(
    `INSERT INTO usuarios (nombre, correo, telefono, contrasena_hash, rol)
     VALUES ($1, $2, '0990000000', 'x', $3) RETURNING id`,
    [`${rol} ${contador}`, `${rol}${contador}.${process.pid}@sirm.test`, rol]
  )
  return rows[0].id
}

export const reservar = async (bd, usuario, fecha, hora, personas, zona = null, observaciones = null) => {
  const { rows } = await bd.query('SELECT sp_crear_reserva_cliente($1, $2, $3, $4, $5, $6) AS reserva',
    [usuario, fecha, hora, personas, zona, observaciones])
  return rows[0].reserva
}

export const reservarPersonal = async (bd, actor, fecha, hora, personas, { usuario = null, zona = null } = {}) => {
  const { rows } = await bd.query('SELECT sp_crear_reserva_personal($1, $2, $3, $4, $5, $6, $7, $8) AS reserva',
    [actor, usuario, usuario ? null : 'Rosa Teléfono', usuario ? null : '0981234567', fecha, hora, personas, zona])
  return rows[0].reserva
}

export const modificar = async (bd, actor, codigo, fecha, hora, personas, zona = null) => {
  const { rows } = await bd.query('SELECT sp_modificar_reserva($1, $2, $3, $4, $5, $6) AS reserva',
    [actor, codigo, fecha, hora, personas, zona])
  return rows[0].reserva
}

export const cancelar = async (bd, actor, codigo, motivo = null) => {
  const { rows } = await bd.query('SELECT sp_cancelar_reserva($1, $2, $3) AS reserva', [actor, codigo, motivo])
  return rows[0].reserva
}

export const cambiarEstado = async (bd, actor, codigo, estado, motivo = null) => {
  const { rows } = await bd.query('SELECT sp_actualizar_estado_reserva($1, $2, $3, $4) AS reserva',
    [actor, codigo, estado, motivo])
  return rows[0].reserva
}

// Devuelve { horas: ['12:00', ...], zonas, mensaje }
export const horarios = async (bd, fecha, personas, zona = null) => {
  const { rows } = await bd.query('SELECT fn_horarios_disponibles($1, $2, $3) AS r', [fecha, personas, zona])
  const { horarios: lista, zonas, mensaje } = rows[0].r
  return { horas: lista.map((h) => h.hora), zonas, mensaje }
}

export const filaReserva = async (bd, codigo) =>
  (await bd.query('SELECT * FROM reservas WHERE codigo = $1', [codigo])).rows[0]

// La acción debe fallar con una regla de negocio: P0001, código en DETAIL y mensaje para el usuario
export const rechaza = async (bd, regla, mensaje, accion) => {
  await bd.query('SAVEPOINT antes')
  await assert.rejects(accion, (error) => {
    assert.equal(error.code, 'P0001', error.message)
    assert.equal(error.detail, regla, error.message)
    assert.match(error.message, mensaje)
    return true
  })
  await bd.query('ROLLBACK TO SAVEPOINT antes')
}
