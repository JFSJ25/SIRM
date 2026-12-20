// Reglas de negocio: backend/schemas/pruebas. Aquí se prueban token, rol, propiedad y códigos HTTP.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import jwt from 'jsonwebtoken'
import {
  base, CONTRASENA, JUEVES, LUNES, pedir, registrar, registrarConRol, reservar, VIERNES
} from './apoyo.js'

test('La API se conecta con sirm_app', async () => {
  const { pool } = await import('../src/database/connection.js')
  const { rows } = await pool.query('SELECT current_user AS usuario, current_database() AS base')
  assert.deepEqual(rows[0], { usuario: 'sirm_app', base: process.env.DB_DATABASE_PRUEBAS })
})

test('CP-17: una cuenta de personal o de administrador no ingresa en la app (RF-04)', async () => {
  for (const rol of ['personal', 'administrador']) {
    const { usuario, token } = await registrarConRol(rol)
    const ingreso = await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena: CONTRASENA } })
    assert.equal(ingreso.estado, 403, rol)
    assert.equal(ingreso.mensaje, 'Esta aplicación es solo para clientes. Usa la página web')
    assert.equal(ingreso.token, undefined)

    // Su token tampoco sirve en ninguna ruta, ni siquiera para consultar la disponibilidad
    const rutas = ['/api/auth/yo', '/api/perfil', `/api/disponibilidad?fecha=${JUEVES}&personas=2`,
      '/api/reservas/mias', '/api/notificaciones']
    for (const ruta of rutas) {
      assert.equal((await pedir('GET', ruta, { token })).estado, 403, `${rol} ${ruta}`)
    }
    assert.equal((await pedir('POST', '/api/reservas', { token, cuerpo: { fecha: JUEVES, hora: '19:00', personas: 2 } })).estado, 403)
  }
})

test('Ciclo completo del cliente: cuenta, reserva, notificaciones y perfil (CA-01)', async () => {
  // Registro e ingreso (RF-01, RF-03), con la contraseña en hash (CA-11)
  const { usuario, token } = await registrar()
  assert.equal(usuario.rol, 'cliente')
  assert.equal(usuario.contrasena_hash, undefined)
  const { rows } = await base.query('SELECT contrasena_hash FROM usuarios WHERE id = $1', [usuario.id])
  assert.match(rows[0].contrasena_hash, /^\$2b\$10\$/)
  assert.equal((await pedir('GET', '/api/auth/yo', { token })).usuario.correo, usuario.correo)

  // Disponibilidad (RF-08 a RF-13)
  const consultar = (parametros) => pedir('GET', `/api/disponibilidad?${new URLSearchParams(parametros)}`, { token })
  const libre = await consultar({ fecha: JUEVES, personas: 4 })
  assert.deepEqual([libre.estado, libre.horarios[0], libre.horarios.at(-1)], [200, { hora: '12:00' }, { hora: '20:30' }])
  // Interior no tiene mesas para 8: se informa la otra zona sin cambiarla (RF-11)
  const interior = await consultar({ fecha: JUEVES, personas: 8, zona: 'Interior' })
  assert.deepEqual([interior.total, interior.otra_zona.zona], [0, 'Terraza'])

  // Crear, ver, modificar y cancelar (RF-14 a RF-21)
  const reserva = await reservar(token, { fecha: JUEVES, hora: '19:00', personas: 2, zona: 'Terraza', observaciones: 'Desde la app' })
  assert.deepEqual([reserva.estado, reserva.zona, reserva.hora_fin], ['confirmada', 'Terraza', '20:30'])
  assert.match(reserva.codigo, /^RES-20270311-\d{4}$/)
  const ruta = `/api/reservas/${reserva.codigo}`

  assert.deepEqual((await pedir('GET', ruta, { token })).reserva, reserva)
  const mias = await pedir('GET', '/api/reservas/mias', { token })
  assert.deepEqual([mias.total, mias.reservas[0].codigo, mias.reservas[0].proxima], [1, reserva.codigo, true])

  const modificada = await pedir('PUT', ruta, { token, cuerpo: { fecha: VIERNES, hora: '13:00', personas: 4 } })
  assert.deepEqual([modificada.estado, modificada.reserva.fecha, modificada.reserva.personas], [200, VIERNES, 4])

  // Notificaciones in-app (RF-25, RF-26): la de creación y la de modificación
  const { total, notificaciones } = await pedir('GET', '/api/notificaciones', { token })
  assert.equal(total, 2) // las de canal correo no aparecen
  assert.equal(notificaciones.at(-1).reserva, reserva.codigo)
  const leida = await pedir('PATCH', `/api/notificaciones/${notificaciones[0].id}/leida`, { token })
  assert.deepEqual([leida.estado, Boolean(leida.notificacion.leida_en)], [200, true])

  assert.equal((await pedir('PATCH', `${ruta}/cancelar`, { token })).reserva.estado, 'cancelada')
  // Cancelada es un estado final: 409
  assert.equal((await pedir('PATCH', `${ruta}/cancelar`, { token })).estado, 409)

  // Perfil y contraseña (RF-05, RF-06)
  const editado = await pedir('PUT', '/api/perfil', { token, cuerpo: { nombre: 'Ana Pérez', telefono: '+593 99 123 4567' } })
  assert.equal(editado.estado, 200)
  assert.equal((await pedir('GET', '/api/perfil', { token })).usuario.nombre, 'Ana Pérez')
  const cambio = await pedir('PUT', '/api/perfil/contrasena', { token, cuerpo: { contrasena_actual: CONTRASENA, contrasena_nueva: 'otra frase bien larga' } })
  assert.equal(cambio.estado, 200)
  const ingresar = async (contrasena) => (await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena } })).estado
  assert.equal(await ingresar(CONTRASENA), 401)
  assert.equal(await ingresar('otra frase bien larga'), 200)

  // Eliminar la cuenta (RF-07): ya no quedan reservas próximas
  assert.equal((await pedir('DELETE', '/api/perfil', { token })).estado, 200)
  assert.equal((await pedir('GET', '/api/auth/yo', { token })).estado, 401)
  assert.equal(await ingresar('otra frase bien larga'), 401)
})

test('RF-07: con una reserva próxima la cuenta no se elimina', async () => {
  const { token } = await registrar()
  const { codigo } = await reservar(token, { fecha: JUEVES, hora: '12:00', personas: 2 })
  assert.equal((await pedir('DELETE', '/api/perfil', { token })).estado, 409)
  await pedir('PATCH', `/api/reservas/${codigo}/cancelar`, { token })
  assert.equal((await pedir('DELETE', '/api/perfil', { token })).estado, 200)
})

test('RNF-03: datos con mal formato y contraseñas débiles responden 400', async () => {
  const datos = { nombre: 'Ana', correo: 'nuevo@sirm.test', telefono: '0991234567', contrasena: CONTRASENA }
  // Falta, en orden: símbolo, mayúscula, minúscula, número; la última es muy corta
  for (const contrasena of ['Clave2026', 'clave2026*', 'CLAVE2026*', 'ClaveSirm*', 'Cl2026*']) {
    const respuesta = await pedir('POST', '/api/auth/registro', { cuerpo: { ...datos, contrasena } })
    assert.deepEqual([respuesta.estado, respuesta.mensaje],
      [400, 'La contraseña debe tener al menos 12 caracteres. Prueba con una frase de varias palabras'])
  }
  for (const malo of [{ nombre: ' ' }, { correo: 'sin-arroba' }, { telefono: 'abc' }, { contrasena: 'corta' }]) {
    assert.equal((await pedir('POST', '/api/auth/registro', { cuerpo: { ...datos, ...malo } })).estado, 400)
  }

  // CP-26: el mismo correo con otras mayúsculas
  const { usuario, token } = await registrar()
  const repetido = await pedir('POST', '/api/auth/registro', { cuerpo: { ...datos, correo: usuario.correo.toUpperCase() } })
  assert.deepEqual([repetido.estado, repetido.mensaje], [409, 'Ya existe una cuenta con ese correo'])

  // Al cambiar la contraseña rige la misma regla (RF-06)
  const debil = await pedir('PUT', '/api/perfil/contrasena', { token, cuerpo: { contrasena_actual: CONTRASENA, contrasena_nueva: 'clave2026*' } })
  assert.equal(debil.estado, 400)

  // Disponibilidad y reservas con datos que no valen
  const consultar = (parametros) => pedir('GET', `/api/disponibilidad?${new URLSearchParams(parametros)}`, { token })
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
  const intentar = async (cuerpo) => (await pedir('POST', '/api/reservas', { token, cuerpo })).estado
  assert.equal(await intentar(undefined), 400)
  assert.equal(await intentar({ fecha: JUEVES, hora: '7pm', personas: 2 }), 400)
  assert.equal(await intentar({ fecha: JUEVES, hora: '16:00', personas: 2 }), 400) // fuera de turno
  assert.equal(await intentar({ fecha: JUEVES, hora: '19:00', personas: 2, observaciones: 'x'.repeat(201) }), 400)
  assert.equal((await pedir('PATCH', '/api/notificaciones/abc/leida', { token })).estado, 400)
})

test('CP-15: un cliente no ve ni cambia lo de otro, y /api/admin no existe', async () => {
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

  // La app no tiene panel ni administración: esas rutas no existen en esta API
  for (const ajena of ['/api/admin/mesas', '/api/admin/configuracion', '/api/personal/reservas', '/api/recordatorios/responder']) {
    const respuesta = await pedir('GET', ajena, { token: duenio.token })
    assert.deepEqual([respuesta.estado, respuesta.mensaje], [404, 'Ruta no encontrada'], ajena)
  }
})

test('Peticiones sin sesión válida y cuentas desactivadas', async () => {
  const { token, usuario } = await registrar()
  for (const ruta of ['/api/auth/yo', '/api/perfil', '/api/disponibilidad', '/api/reservas/mias', '/api/notificaciones']) {
    assert.equal((await pedir('GET', ruta)).estado, 401, ruta)
    assert.equal((await pedir('GET', ruta, { token: `${token}x` })).estado, 401, ruta)
  }
  await base.query("UPDATE usuarios SET estado = 'inactivo' WHERE id = $1", [usuario.id])
  assert.equal((await pedir('GET', '/api/perfil', { token })).estado, 401)
  const ingreso = await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena: CONTRASENA } })
  assert.equal(ingreso.estado, 403)
})

test('RNF-05: el token dura 7 días y uno vencido responde 401', async () => {
  const { usuario, token } = await registrar()
  const dias = (jwt.decode(token).exp - jwt.decode(token).iat) / 86400
  assert.equal(dias, 7)

  // Firmado con la clave de la API, pero con el vencimiento hace un minuto
  const vencido = jwt.sign({ id: usuario.id, exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRETO)
  const respuesta = await pedir('GET', '/api/auth/yo', { token: vencido })
  assert.deepEqual([respuesta.estado, respuesta.mensaje], [401, 'Inicia sesión para continuar'])
})

test('RNF-09: sin base de datos, el mensaje dice que el servicio no está disponible', async (t) => {
  const { token } = await registrar()
  const { pool } = await import('../src/database/connection.js')
  // La consulta falla como cuando PostgreSQL está detenido; el detalle iría a la consola
  t.mock.method(pool, 'query', async () => { throw Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' }) })
  t.mock.method(console, 'error', () => {})
  const respuesta = await pedir('GET', '/api/reservas/mias', { token })
  assert.deepEqual([respuesta.estado, respuesta.mensaje], [500, 'El servicio no está disponible. Intenta en unos minutos'])
})

test('Un cuerpo que no es JSON responde 400', async () => {
  const respuesta = await fetch('http://localhost:3101/api/auth/ingresar', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{correo'
  })
  assert.equal(respuesta.status, 400)
  assert.equal((await respuesta.json()).mensaje, 'La solicitud no tiene un formato válido')
})

test('RNF-01: el registro y el cambio rechazan contraseñas predecibles o de más de 72 bytes, y el ingreso no trunca', async () => {
  const larga = 'el gato negro duerme junto a la ventana mientras llueve sobre el tejado viejo'.slice(0, 72)
  const datos = { nombre: 'Ana', correo: 'larga@sirm.test', telefono: '0991234567' }
  const registro = (contrasena) => pedir('POST', '/api/auth/registro', { cuerpo: { ...datos, contrasena } })
  assert.match((await registro('Sirm2026/*/*/*/*///*/*')).mensaje, /fácil de adivinar/)
  assert.match((await registro(`${larga}x`)).mensaje, /demasiado larga/)
  // Su propio correo tampoco sirve
  assert.match((await registro('larga 1990 !!!!!!!!!!')).mensaje, /fácil de adivinar/)
  const { estado, token } = await registro(larga)
  assert.equal(estado, 201)

  const ingresar = async (contrasena) => (await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: datos.correo, contrasena } })).estado
  assert.equal(await ingresar(larga), 200)
  assert.equal(await ingresar(`${larga}otra`), 401)

  const cambiar = (actual, nueva) => pedir('PUT', '/api/perfil/contrasena', { token, cuerpo: { contrasena_actual: actual, contrasena_nueva: nueva } })
  const bloqueada = await cambiar(larga, 'Larga2026/*/*/*/*/*')
  assert.equal(bloqueada.estado, 400)
  assert.match(bloqueada.mensaje, /fácil de adivinar/)
  assert.equal((await cambiar(`${larga}otra`, 'otra frase bien larga')).estado, 400)
  assert.equal(await ingresar(larga), 200)
})
