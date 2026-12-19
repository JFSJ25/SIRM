// RNF-41: límite de contraseñas incorrectas seguidas (NIST SP 800-63B-4, 3.2.2)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { base, CONTRASENA, pedir, registrar } from './apoyo.js'

const ingresar = (correo, contrasena = CONTRASENA) =>
  pedir('POST', '/api/auth/ingresar', { cuerpo: { correo, contrasena } })
const fallar = async (correo, veces) => {
  for (let i = 0; i < veces; i += 1) assert.equal((await ingresar(correo, 'no es esta')).estado, 401)
}

test('Diez incorrectas seguidas pausan el ingreso 15 minutos, también con la correcta', async () => {
  const { usuario: { correo }, token } = await registrar()
  const otro = await registrar()
  await fallar(correo, 10)
  const pausada = await ingresar(correo)
  assert.equal(pausada.estado, 429)
  assert.equal(pausada.mensaje, 'Demasiadas contraseñas incorrectas. Vuelve a intentarlo en 15 min')
  assert.equal(pausada.token, undefined)

  // La sesión ya abierta y las demás cuentas siguen funcionando
  assert.equal((await pedir('GET', '/api/auth/yo', { token })).estado, 200)
  assert.equal((await ingresar(otro.usuario.correo)).estado, 200)

  // Al terminar la pausa se puede ingresar
  await base.query("UPDATE usuarios SET bloqueado_hasta = now() - interval '1 second' WHERE correo = $1", [correo])
  const sesion = await ingresar(correo)
  assert.equal(sesion.estado, 200)
  assert.deepEqual(Object.keys(sesion.usuario).sort(), ['correo', 'creado_en', 'estado', 'id', 'nombre', 'rol', 'telefono'])
})

test('Un ingreso correcto borra la cuenta de fallos', async () => {
  const { usuario: { correo } } = await registrar()
  await fallar(correo, 9)
  assert.equal((await ingresar(correo)).estado, 200)
  await fallar(correo, 9)
  assert.equal((await ingresar(correo)).estado, 200)
})

test('Diez intentos a la vez cuentan como diez', async () => {
  const { usuario: { correo } } = await registrar()
  await Promise.all(Array.from({ length: 10 }, () => ingresar(correo, 'no es esta')))
  assert.equal((await ingresar(correo)).estado, 429)
})
