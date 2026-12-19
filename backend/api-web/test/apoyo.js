// Apoyo para las pruebas de la API: se ejecutan por HTTP contra la base sirm_pruebas (nunca sirm).
// Cada archivo de pruebas recrea la base, por eso se ejecutan de uno en uno (npm test).
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after } from 'node:test'
import { crearBase } from '../../schemas/pruebas/apoyo.js'

export { AHORA, JUEVES, LUNES, MIERCOLES, VIERNES } from '../../schemas/pruebas/apoyo.js'

// 1. Recrea la base con el usuario postgres y el reloj fijo en el 10/03/2027 a las 10:00
export const base = await crearBase()

// 2. Levanta la API sobre esa base. Se quitan el usuario y la clave de postgres
//    para que la API tome los suyos (sirm_app) de su propio .env
delete process.env.DB_USER
delete process.env.DB_PASSWORD
process.env.DB_DATABASE = process.env.DB_DATABASE_PRUEBAS
process.env.PORT = '3100'
process.env.JWT_SECRETO = 'clave-solo-para-pruebas'
// Los correos que escribe la API van a una carpeta temporal, no a la de la demo
process.env.CARPETA_CORREOS = await mkdtemp(path.join(tmpdir(), 'correos-api-'))
after(() => rm(process.env.CARPETA_CORREOS, { recursive: true, force: true }))

// Si una prueba importa algo de src con "import ... from", la conexión se crea antes de este punto,
// con la base del .env (sirm). Se detiene aquí: esas importaciones van con await import(), después de apoyo.js
const { pool } = await import('../src/database/connection.js')
if (pool.options.database !== process.env.DB_DATABASE_PRUEBAS) {
  throw new Error('La API no está conectada a la base de pruebas: revisa los import de src en la prueba')
}
await import('../src/app.js')

// Cambia la hora del restaurante, solo en la base de pruebas: fijarReloj('2027-03-10 13:16')
export const fijarReloj = (momento) => base.query(`
  CREATE OR REPLACE FUNCTION fn_ahora_local() RETURNS timestamp LANGUAGE sql STABLE AS $$
    SELECT '${momento}'::timestamp
  $$`)

export const pedir = async (metodo, ruta, { token, cuerpo } = {}) => {
  const respuesta = await fetch(`http://localhost:3100${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: cuerpo && JSON.stringify(cuerpo)
  })
  return { estado: respuesta.status, ...await respuesta.json() }
}

export const CONTRASENA = 'mesa azul junto al rio'
let contador = 0
export const registrar = async () => {
  contador += 1
  const cuerpo = { nombre: `Cliente ${contador}`, correo: `cliente${contador}@sirm.test`, telefono: '0991234567', contrasena: CONTRASENA }
  const respuesta = await pedir('POST', '/api/auth/registro', { cuerpo })
  assert.equal(respuesta.estado, 201, respuesta.mensaje)
  return respuesta
}

// El rol se lee de la base en cada petición: el mismo token sirve después de cambiarlo
export const registrarConRol = async (rol) => {
  const sesion = await registrar()
  await base.query('UPDATE usuarios SET rol = $2 WHERE id = $1', [sesion.usuario.id, rol])
  return sesion
}

export const reservar = async (token, cuerpo) => {
  const respuesta = await pedir('POST', '/api/reservas', { token, cuerpo })
  assert.equal(respuesta.estado, 201, respuesta.mensaje)
  return respuesta.reserva
}
