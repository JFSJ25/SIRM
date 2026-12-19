// RNF-41: fn_registrar_ingreso cuenta las contraseñas incorrectas seguidas y pausa el ingreso.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { crearBase, crearUsuario, enTransaccion } from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.end())

test('RNF-41: suma los fallos, pausa al llegar al máximo y un ingreso correcto lo borra', enTransaccion(() => base, async (bd) => {
  const usuario = await crearUsuario(bd)
  const registrar = (correcto) => bd.query('SELECT fn_registrar_ingreso($1, $2)', [usuario, correcto])
  const estado = async () => (await bd.query(
    `SELECT intentos_fallidos AS fallos, extract(epoch FROM bloqueado_hasta - now())::int / 60 AS minutos
     FROM usuarios WHERE id = $1`, [usuario])).rows[0]

  for (let i = 0; i < 9; i += 1) await registrar(false)
  assert.deepEqual(await estado(), { fallos: 9, minutos: null })
  await registrar(false)
  assert.deepEqual(await estado(), { fallos: 0, minutos: 15 })
  await registrar(true)
  assert.deepEqual(await estado(), { fallos: 0, minutos: null })

  // El máximo y la espera salen de configuracion
  await bd.query("UPDATE configuracion SET valor = '2' WHERE clave = 'ingreso_maximo_intentos'")
  await bd.query("UPDATE configuracion SET valor = '60' WHERE clave = 'ingreso_minutos_espera'")
  await registrar(false)
  await registrar(false)
  assert.deepEqual(await estado(), { fallos: 0, minutos: 60 })
}))
