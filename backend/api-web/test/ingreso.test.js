// RNF-41: límite de contraseñas incorrectas seguidas (NIST SP 800-63B-4, 3.2.2)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { base, CONTRASENA, pedir, registrar, registrarConRol } from './apoyo.js'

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

test('Restablecer la contraseña (RF-59) o asignar otra al personal (RF-51) quita la pausa', async () => {
  const { token } = await registrarConRol('administrador')
  const cliente = (await registrar()).usuario
  await fallar(cliente.correo, 10)
  const { contrasena } = await pedir('PATCH', `/api/admin/usuarios/${cliente.id}/contrasena`, { token })
  assert.equal((await ingresar(cliente.correo, contrasena)).estado, 200)

  const { id, nombre, correo } = (await registrarConRol('personal')).usuario
  await fallar(correo, 10)
  const editar = (cambios) => pedir('PUT', `/api/admin/personal/${id}`, { token, cuerpo: { nombre, correo, ...cambios } })
  assert.equal((await editar({})).estado, 200) // sin contraseña nueva, la pausa sigue
  assert.equal((await ingresar(correo)).estado, 429)
  assert.equal((await editar({ contrasena: 'otra frase bien larga' })).estado, 200)
  assert.equal((await ingresar(correo, 'otra frase bien larga')).estado, 200)
})

test('El administrador cambia el máximo de intentos y la espera desde Configuración (RF-48)', async () => {
  const { token } = await registrarConRol('administrador')
  const { configuracion } = await pedir('GET', '/api/admin/configuracion', { token })
  assert.equal(configuracion.filter(({ clave }) => clave.startsWith('ingreso_')).length, 2)
  const guardar = (parametros) => pedir('PUT', '/api/admin/configuracion', { token, cuerpo: { parametros } })
  assert.equal((await guardar({ ingreso_maximo_intentos: 101 })).estado, 400) // NIST: no más de 100
  assert.equal((await guardar({ ingreso_maximo_intentos: 3, ingreso_minutos_espera: 30 })).estado, 200)
  const { usuario: { correo } } = await registrar()
  await fallar(correo, 3)
  assert.match((await ingresar(correo)).mensaje, /en 30 min/)
})
