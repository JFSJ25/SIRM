// Correos simulados y recordatorios: CA-09, CP-23 y CP-24.
// La tarea de cada minuto no arranca en las pruebas: aquí se llama directamente al servicio.
import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { base, fijarReloj, pedir, registrar, registrarConRol, reservar } from './apoyo.js'

// Con await, para que la conexión se cree después de que apoyo.js elija la base de pruebas
const { procesarCorreosService } = await import('../src/services/correos.service.js')
const { crearTokenRecordatorio } = await import('../src/services/recordatorios.service.js')

// El enlace vence con el reloj real: un año lejano evita que estas pruebas fallen cuando pase 2027
const HOY = '2099-03-11' // miércoles
const MANANA = '2099-03-12'
await fijarReloj(`${HOY} 10:00`)

const carpeta = await mkdtemp(path.join(tmpdir(), 'correos-'))
after(() => rm(carpeta, { recursive: true }))

const personal = await registrarConRol('personal')
const registrarReserva = async (cuerpo) => (await pedir('POST', '/api/personal/reservas', {
  token: personal.token, cuerpo: { fecha: MANANA, hora: '13:00', personas: 2, origen: 'telefono', ...cuerpo }
})).reserva

const correos = async (codigo) => (await base.query(
  `SELECT n.* FROM notificaciones n JOIN reservas r ON r.id = n.reserva_id
   WHERE r.codigo = $1 AND n.canal = 'correo' ORDER BY n.id`, [codigo])).rows
const leerCorreo = (correo) => readFile(path.join(carpeta, `correo-${correo.id}.html`), 'utf8')

const responder = (token, accion) => pedir('POST', '/api/recordatorios/responder', { cuerpo: { token, accion } })

// Genera los correos y devuelve el token del enlace del último recordatorio de la reserva
const tokenDelCorreo = async (codigo) => {
  await procesarCorreosService(carpeta)
  const recordatorio = (await correos(codigo)).findLast((c) => c.asunto.startsWith('Recordatorio'))
  return (await leerCorreo(recordatorio)).match(/http:\/\/localhost:4200\/recordatorio\?token=([^"]+)/)[1]
}

test('CA-09: crear, modificar y cancelar generan su correo; sin cuenta, ninguno', async () => {
  const { token, usuario } = await registrar()
  const { codigo } = await reservar(token, { fecha: MANANA, hora: '19:00', personas: 2 })
  await pedir('PUT', `/api/reservas/${codigo}`, { token, cuerpo: { fecha: MANANA, hora: '20:00', personas: 2 } })
  await pedir('PATCH', `/api/reservas/${codigo}/cancelar`, { token })
  const sinCuenta = await registrarReserva({ nombre: 'Rosa Teléfono', telefono: '0981234567' })
  await procesarCorreosService(carpeta)

  const generados = await correos(codigo)
  assert.deepEqual(generados.map((c) => c.asunto.split(' ')[1]), ['confirmada', 'modificada', 'cancelada'])
  for (const correo of generados) {
    assert.deepEqual([correo.estado, correo.intentos], ['enviada', 1])
    const html = await leerCorreo(correo)
    for (const texto of [usuario.correo, correo.asunto, correo.contenido]) assert.ok(html.includes(texto))
    assert.ok(!html.includes('recordatorio?token')) // el enlace es solo de los recordatorios
  }
  assert.deepEqual(await correos(sinCuenta.codigo), [])

  // Otra vuelta de la tarea no repite nada
  const archivos = await readdir(carpeta)
  await procesarCorreosService(carpeta)
  assert.deepEqual(await readdir(carpeta), archivos)
})

test('CP-23: si no se puede escribir, la reserva se crea y el correo se reintenta', async () => {
  // Un archivo en lugar de la carpeta: escribir dentro falla en cualquier sistema
  const sinPermiso = path.join(carpeta, 'no-es-carpeta')
  await writeFile(sinPermiso, '')
  const { token } = await registrar()
  const reserva = await reservar(token, { fecha: '2099-03-14', hora: '13:00', personas: 2 })
  assert.equal(reserva.estado, 'confirmada')
  const correo = async () => (await correos(reserva.codigo))[0]
  const llegaLaHora = () => base.query("UPDATE notificaciones SET proximo_intento_en = now() WHERE estado = 'fallida'")

  await procesarCorreosService(sinPermiso)
  const fallido = await correo()
  assert.deepEqual([fallido.estado, fallido.intentos], ['fallida', 1])
  assert.ok(fallido.proximo_intento_en > new Date())

  // Todavía no pasan los 5 minutos
  await procesarCorreosService(carpeta)
  assert.equal((await correo()).estado, 'fallida')

  await llegaLaHora()
  await procesarCorreosService(carpeta)
  assert.deepEqual([(await correo()).estado, (await correo()).intentos], ['enviada', 2])
  assert.ok((await leerCorreo(fallido)).includes(reserva.codigo))

  // Al tercer fallo ya no se programa otro intento
  const otra = await reservar(token, { fecha: '2099-03-14', hora: '19:00', personas: 2 })
  for (let i = 0; i < 3; i++) {
    await procesarCorreosService(sinPermiso)
    if (i < 2) await llegaLaHora()
  }
  const [abandonado] = await correos(otra.codigo)
  assert.deepEqual([abandonado.estado, abandonado.intentos, abandonado.proximo_intento_en], ['fallida', 3, null])
})

test('CP-24: una reserva pendiente se confirma desde el enlace y queda auditada', async () => {
  const { usuario } = await registrar()
  const { codigo, estado } = await registrarReserva({ cliente_id: usuario.id, fecha: HOY, hora: '19:00' })
  assert.equal(estado, 'pendiente')
  const token = await tokenDelCorreo(codigo)

  const respuesta = await responder(token, 'confirmar')
  assert.deepEqual([respuesta.estado, respuesta.mensaje], [200, 'Confirmaste tu asistencia'])
  assert.deepEqual([respuesta.reserva.codigo, respuesta.reserva.estado], [codigo, 'confirmada'])

  const { rows } = await base.query(
    `SELECT a.usuario_id, a.valor_anterior, a.valor_nuevo FROM auditoria a JOIN reservas r ON r.id = a.reserva_id
     WHERE r.codigo = $1 AND a.accion = 'estado_reserva_actualizado'`, [codigo])
  assert.deepEqual(rows, [{ usuario_id: usuario.id, valor_anterior: { estado: 'pendiente' }, valor_nuevo: { estado: 'confirmada' } }])

  // Pulsar otra vez no es un error ni se audita de nuevo
  const repetida = await responder(token, 'confirmar')
  assert.deepEqual([repetida.estado, repetida.mensaje], [200, 'Tu asistencia ya estaba confirmada'])
})

test('RF-29: cancelar desde el enlace respeta el plazo de 2 horas', async () => {
  const { token: sesion } = await registrar()
  const { codigo } = await reservar(sesion, { fecha: HOY, hora: '15:00', personas: 2 })
  const token = await tokenDelCorreo(codigo)

  await fijarReloj(`${HOY} 13:30`)
  const tarde = await responder(token, 'cancelar')
  assert.equal(tarde.estado, 409)
  assert.match(tarde.mensaje, /hasta 2 horas antes/)

  await fijarReloj(`${HOY} 10:00`)
  const respuesta = await responder(token, 'cancelar')
  assert.deepEqual([respuesta.estado, respuesta.reserva.estado], [200, 'cancelada'])
  for (const accion of ['cancelar', 'confirmar']) {
    const repetida = await responder(token, accion)
    assert.deepEqual([repetida.estado, repetida.mensaje], [409, 'Esta reserva ya está cancelada'])
  }
})

test('El token del recordatorio no inicia sesión, ni el de sesión responde recordatorios', async () => {
  const { token: sesion, usuario } = await registrar()
  const { codigo } = await reservar(sesion, { fecha: HOY, hora: '12:30', personas: 2 })
  const token = await tokenDelCorreo(codigo)

  for (const ruta of ['/api/auth/yo', '/api/perfil', '/api/reservas/mias']) {
    assert.equal((await pedir('GET', ruta, { token })).estado, 401, ruta)
  }

  const vencido = crearTokenRecordatorio({ codigo, cliente: usuario.id, vence: Math.floor(Date.now() / 1000) - 1 })
  for (const malo of [sesion, vencido, `${token}x`, undefined]) {
    const respuesta = await responder(malo, 'confirmar')
    assert.deepEqual([respuesta.estado, respuesta.mensaje], [400, 'El enlace no es válido o ya venció'])
  }
  assert.equal((await responder(token, 'borrar')).estado, 400)
})
