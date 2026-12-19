// Apoyo para las pruebas de la API móvil: se ejecutan por HTTP contra la base sirm_pruebas (nunca sirm).
// Cada archivo de pruebas recrea la base, por eso se ejecutan de uno en uno (npm test).
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { crearBase } from '../../schemas/pruebas/apoyo.js'

export { AHORA, JUEVES, LUNES, MIERCOLES, VIERNES } from '../../schemas/pruebas/apoyo.js'

// 1. Recrea la base con el usuario postgres y el reloj fijo en el 10/03/2027 a las 10:00
export const base = await crearBase()

// 2. Levanta la API sobre esa base. Se quitan el usuario y la clave de postgres
//    para que la API tome los suyos (sirm_app) de su propio .env
delete process.env.DB_USER
delete process.env.DB_PASSWORD
process.env.DB_DATABASE = process.env.DB_DATABASE_PRUEBAS
process.env.PORT = '3101'
process.env.JWT_SECRETO = 'clave-solo-para-pruebas'

// Si una prueba importa algo de src con "import ... from", la conexión se crea antes de este punto,
// con la base del .env (sirm). Se detiene aquí: esas importaciones van con await import(), después de apoyo.js
const { pool } = await import('../src/database/connection.js')
if (pool.options.database !== process.env.DB_DATABASE_PRUEBAS) {
  throw new Error('La API no está conectada a la base de pruebas: revisa los import de src en la prueba')
}
await import('../src/app.js')

export const API = 'http://localhost:3101'
export const API_WEB = 'http://localhost:3102'

export const pedir = async (metodo, ruta, { token, cuerpo, api = API } = {}) => {
  const respuesta = await fetch(`${api}${ruta}`, {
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

// CP-13 y CA-12: api-web como un proceso aparte, en el puerto 3102 y sobre la misma base de
// pruebas. Toma de su .env solo el usuario sirm_app, porque ya no está el de postgres.
// Devuelve el proceso para cerrarlo al terminar la prueba (solo este, ninguno más).
export const levantarApiWeb = async () => {
  const proceso = spawn(process.execPath, ['src/app.js'], {
    cwd: path.join(import.meta.dirname, '..', '..', 'api-web'),
    env: { ...process.env, PORT: '3102' },
    stdio: 'ignore' // su consola (conexión y tarea de correos) no aporta nada aquí
  })
  // Espera a que responda; si no arranca en 20 s, la prueba falla con un mensaje claro
  for (let intento = 0; intento < 100; intento += 1) {
    try {
      if ((await fetch(`${API_WEB}/`)).ok) return proceso
    } catch {
      await new Promise((seguir) => setTimeout(seguir, 200))
    }
  }
  proceso.kill()
  throw new Error('api-web no respondió en el puerto 3102')
}
