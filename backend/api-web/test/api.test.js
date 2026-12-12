// Prueba la API completa, por HTTP, contra la base sirm_pruebas (nunca sirm).
// Reglas de negocio: backend/schemas/pruebas. Aquí se prueban token, rol, propiedad y códigos HTTP.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crearBase, JUEVES, LUNES, VIERNES } from '../../schemas/pruebas/apoyo.js'

// 1. Recrea la base con el usuario postgres y el reloj fijo en el 10/03/2027 a las 10:00
const base = await crearBase()

// 2. Levanta la API sobre esa base. Se quitan el usuario y la clave de postgres
//    para que la API tome los suyos (sirm_app) de su propio .env
delete process.env.DB_USER
delete process.env.DB_PASSWORD
process.env.DB_DATABASE = process.env.DB_DATABASE_PRUEBAS
process.env.PORT = '3100'
process.env.JWT_SECRETO = 'clave-solo-para-pruebas'
await import('../src/app.js')

const pedir = async (metodo, ruta, { token, cuerpo } = {}) => {
  const respuesta = await fetch(`http://localhost:3100${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: cuerpo && JSON.stringify(cuerpo)
  })
  return { estado: respuesta.status, ...await respuesta.json() }
}

const CONTRASENA = 'Clave2026*'
let contador = 0
const registrar = async () => {
  contador += 1
  const cuerpo = { nombre: `Cliente ${contador}`, correo: `cliente${contador}@sirm.test`, telefono: '0991234567', contrasena: CONTRASENA }
  const respuesta = await pedir('POST', '/api/auth/registro', { cuerpo })
  assert.equal(respuesta.estado, 201, respuesta.mensaje)
  return respuesta
}
const reservar = async (token, cuerpo) => {
  const respuesta = await pedir('POST', '/api/reservas', { token, cuerpo })
  assert.equal(respuesta.estado, 201, respuesta.mensaje)
  return respuesta.reserva
}

test('La API se conecta con sirm_app', async () => {
  const { pool } = await import('../src/database/connection.js')
  const { rows } = await pool.query('SELECT current_user AS usuario, current_database() AS base')
  assert.deepEqual(rows[0], { usuario: 'sirm_app', base: process.env.DB_DATABASE_PRUEBAS })
})

test('Registro, ingreso y sesión (RF-01, RF-03, CA-11)', async () => {
  const { usuario, token } = await registrar()
  assert.equal(usuario.rol, 'cliente')
  assert.equal(usuario.contrasena_hash, undefined)
  const { rows } = await base.query('SELECT contrasena_hash FROM usuarios WHERE id = $1', [usuario.id])
  assert.match(rows[0].contrasena_hash, /^\$2b\$10\$/)

  const sesion = await pedir('GET', '/api/auth/yo', { token })
  assert.equal(sesion.usuario.correo, usuario.correo)

  const ingreso = await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo.toUpperCase(), contrasena: CONTRASENA } })
  assert.equal(ingreso.estado, 200)
  assert.equal(ingreso.usuario.contrasena_hash, undefined)

  for (const cuerpo of [{ correo: usuario.correo, contrasena: 'otra-clave' }, { correo: 'nadie@sirm.test', contrasena: CONTRASENA }]) {
    const fallo = await pedir('POST', '/api/auth/ingresar', { cuerpo })
    assert.deepEqual([fallo.estado, fallo.mensaje], [401, 'Correo o contraseña incorrectos'])
  }
})

test('CP-26: correo repetido con otras mayúsculas, y datos con mal formato', async () => {
  const { usuario } = await registrar()
  const datos = { nombre: 'Otra persona', correo: usuario.correo.toUpperCase(), telefono: '0991234567', contrasena: CONTRASENA }
  const repetido = await pedir('POST', '/api/auth/registro', { cuerpo: datos })
  assert.deepEqual([repetido.estado, repetido.mensaje], [409, 'Ya existe una cuenta con ese correo'])

  for (const malo of [{ nombre: ' ' }, { correo: 'sin-arroba' }, { telefono: 'abc' }, { contrasena: 'corta' }]) {
    const cuerpo = { ...datos, correo: 'nuevo@sirm.test', ...malo }
    assert.equal((await pedir('POST', '/api/auth/registro', { cuerpo })).estado, 400)
  }
})

test('Perfil y contraseña (RF-05, RF-06)', async () => {
  const { token, usuario } = await registrar()
  const editado = await pedir('PUT', '/api/perfil', { token, cuerpo: { nombre: 'Ana Pérez', telefono: '+593 99 123 4567' } })
  assert.equal(editado.estado, 200)
  assert.equal((await pedir('GET', '/api/perfil', { token })).usuario.nombre, 'Ana Pérez')

  const cambiar = (actual, nueva) => pedir('PUT', '/api/perfil/contrasena', { token, cuerpo: { contrasena_actual: actual, contrasena_nueva: nueva } })
  assert.equal((await cambiar('incorrecta', 'Nueva2026*')).estado, 400)
  assert.equal((await cambiar(CONTRASENA, 'Nueva2026*')).estado, 200)
  const ingresar = async (contrasena) => (await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena } })).estado
  assert.equal(await ingresar(CONTRASENA), 401)
  assert.equal(await ingresar('Nueva2026*'), 200)
})

test('Disponibilidad (RF-08, RF-11 a RF-13)', async () => {
  const { token } = await registrar()
  const consultar = (parametros) => pedir('GET', `/api/disponibilidad?${new URLSearchParams(parametros)}`, { token })

  const libre = await consultar({ fecha: JUEVES, personas: 4 })
  assert.equal(libre.estado, 200)
  assert.deepEqual([libre.horarios[0], libre.horarios.at(-1), libre.otra_zona], [{ hora: '12:00' }, { hora: '20:30' }, null])
  assert.equal(new Set(libre.horarios.map((h) => h.hora)).size, libre.total)

  // Interior no tiene mesas para 8: se informa la otra zona sin cambiarla
  const interior = await consultar({ fecha: JUEVES, personas: 8, zona: 'Interior' })
  assert.deepEqual([interior.total, interior.otra_zona.zona], [0, 'Terraza'])
  assert.ok(interior.otra_zona.horarios.length > 0)

  const rechazos = [
    [{ fecha: JUEVES, personas: 11 }, /máximo es de 10/],
    [{ fecha: LUNES, personas: 2 }, /no atiende los lunes/],
    [{ fecha: JUEVES, personas: 2, zona: 'Azotea' }, /zona no existe/],
    [{ fecha: '11-03-2027', personas: 2 }, /Indica la fecha/],
    [{ fecha: '2027-02-31', personas: 2 }, /formato no válido/]
  ]
  for (const [parametros, mensaje] of rechazos) {
    const respuesta = await consultar(parametros)
    assert.equal(respuesta.estado, 400)
    assert.match(respuesta.mensaje, mensaje)
  }
})

test('Ciclo de la reserva: crear, ver, modificar y cancelar (CA-01)', async () => {
  const { token } = await registrar()
  const reserva = await reservar(token, { fecha: JUEVES, hora: '19:00', personas: 2, zona: 'Terraza', observaciones: 'Cerca de la baranda' })
  assert.deepEqual([reserva.estado, reserva.zona, reserva.hora_fin], ['confirmada', 'Terraza', '20:30'])
  assert.match(reserva.codigo, /^RES-20270311-\d{4}$/)
  const ruta = `/api/reservas/${reserva.codigo}`

  assert.deepEqual((await pedir('GET', ruta, { token })).reserva, reserva)
  const mias = await pedir('GET', '/api/reservas/mias', { token })
  assert.deepEqual([mias.total, mias.reservas[0].codigo, mias.reservas[0].proxima], [1, reserva.codigo, true])

  const modificada = await pedir('PUT', ruta, { token, cuerpo: { fecha: VIERNES, hora: '13:00', personas: 4 } })
  assert.equal(modificada.estado, 200)
  assert.deepEqual([modificada.reserva.fecha, modificada.reserva.personas, modificada.reserva.zona_preferida_id], [VIERNES, 4, null])

  assert.equal((await pedir('PATCH', `${ruta}/cancelar`, { token })).reserva.estado, 'cancelada')
  // Cancelada es un estado final: 409
  assert.equal((await pedir('PATCH', `${ruta}/cancelar`, { token })).estado, 409)
})

test('Errores al reservar: 400 por el dato pedido, 409 por el estado actual', async () => {
  const { token } = await registrar()
  const intentar = async (cuerpo) => (await pedir('POST', '/api/reservas', { token, cuerpo })).estado
  assert.equal(await intentar(undefined), 400)
  assert.equal(await intentar({ fecha: JUEVES, hora: '7pm', personas: 2 }), 400)
  assert.equal(await intentar({ fecha: JUEVES, hora: '16:00', personas: 2 }), 400)
  assert.equal(await intentar({ fecha: JUEVES, hora: '19:00', personas: 2, observaciones: 'x'.repeat(201) }), 400)

  // Única mesa para 8: la segunda reserva recibe 409
  await reservar(token, { fecha: VIERNES, hora: '18:00', personas: 8 })
  const otro = await registrar()
  const ocupada = await pedir('POST', '/api/reservas', { token: otro.token, cuerpo: { fecha: VIERNES, hora: '18:30', personas: 8 } })
  assert.equal(ocupada.estado, 409)
  assert.match(ocupada.mensaje, /No hay mesas disponibles/)
})

test('Notificaciones (RF-25, RF-26)', async () => {
  const { token } = await registrar()
  const { codigo } = await reservar(token, { fecha: JUEVES, hora: '12:00', personas: 2 })
  const { total, notificaciones } = await pedir('GET', '/api/notificaciones', { token })
  assert.equal(total, 1) // la del correo no aparece
  assert.deepEqual([notificaciones[0].reserva, notificaciones[0].leida_en], [codigo, null])

  const leida = await pedir('PATCH', `/api/notificaciones/${notificaciones[0].id}/leida`, { token })
  assert.equal(leida.estado, 200)
  assert.ok(leida.notificacion.leida_en)
  assert.equal((await pedir('PATCH', '/api/notificaciones/abc/leida', { token })).estado, 400)
})

test('Eliminar la cuenta (RF-07)', async () => {
  const { token, usuario } = await registrar()
  const { codigo } = await reservar(token, { fecha: JUEVES, hora: '12:00', personas: 2 })
  assert.equal((await pedir('DELETE', '/api/perfil', { token })).estado, 409)

  await pedir('PATCH', `/api/reservas/${codigo}/cancelar`, { token })
  assert.equal((await pedir('DELETE', '/api/perfil', { token })).estado, 200)
  // El token todavía no vence, pero la cuenta ya no está activa
  assert.equal((await pedir('GET', '/api/auth/yo', { token })).estado, 401)
  const ingreso = await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena: CONTRASENA } })
  assert.equal(ingreso.estado, 401)
})

test('Una cuenta desactivada no ingresa ni usa su token', async () => {
  const { token, usuario } = await registrar()
  await base.query("UPDATE usuarios SET estado = 'inactivo' WHERE id = $1", [usuario.id])
  assert.equal((await pedir('GET', '/api/perfil', { token })).estado, 401)
  const ingreso = await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena: CONTRASENA } })
  assert.equal(ingreso.estado, 403)
})

test('CP-15: un cliente no ve, modifica ni cancela la reserva de otro', async () => {
  const duenio = await registrar()
  const intruso = await registrar()
  const reserva = await reservar(duenio.token, { fecha: JUEVES, hora: '13:00', personas: 4 })
  const ruta = `/api/reservas/${reserva.codigo}`

  const intentos = [
    await pedir('GET', ruta, { token: intruso.token }),
    await pedir('PUT', ruta, { token: intruso.token, cuerpo: { fecha: VIERNES, hora: '13:00', personas: 2 } }),
    await pedir('PATCH', `${ruta}/cancelar`, { token: intruso.token })
  ]
  for (const intento of intentos) {
    assert.equal(intento.estado, 404)
    assert.equal(intento.reserva, undefined)
  }
  assert.deepEqual((await pedir('GET', ruta, { token: duenio.token })).reserva, reserva)
  assert.equal((await pedir('GET', '/api/reservas/mias', { token: intruso.token })).total, 0)

  // Tampoco marca sus notificaciones
  const { notificaciones } = await pedir('GET', '/api/notificaciones', { token: duenio.token })
  const ajena = await pedir('PATCH', `/api/notificaciones/${notificaciones[0].id}/leida`, { token: intruso.token })
  assert.equal(ajena.estado, 404)
})

test('CP-15: rutas de otro rol y peticiones sin sesión válida', async () => {
  const { token, usuario } = await registrar()
  // En F4, cuando exista /api/admin, debe responder 403
  assert.equal((await pedir('GET', '/api/admin/mesas', { token })).estado, 404)

  for (const ruta of ['/api/auth/yo', '/api/perfil', '/api/disponibilidad', '/api/reservas/mias', '/api/notificaciones']) {
    assert.equal((await pedir('GET', ruta)).estado, 401, ruta)
    assert.equal((await pedir('GET', ruta, { token: `${token}x` })).estado, 401, ruta)
  }

  // La misma cuenta con rol de personal: consulta disponibilidad, pero no entra a lo del cliente
  await base.query("UPDATE usuarios SET rol = 'personal' WHERE id = $1", [usuario.id])
  for (const ruta of ['/api/perfil', '/api/reservas/mias', '/api/notificaciones']) {
    assert.equal((await pedir('GET', ruta, { token })).estado, 403, ruta)
  }
  assert.equal((await pedir('GET', `/api/disponibilidad?fecha=${JUEVES}&personas=2`, { token })).estado, 200)
})

test('Un cuerpo que no es JSON responde 400', async () => {
  const respuesta = await fetch('http://localhost:3100/api/auth/ingresar', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{correo'
  })
  assert.equal(respuesta.status, 400)
  assert.equal((await respuesta.json()).mensaje, 'La solicitud no tiene un formato válido')
})
