// Parte del personal: CA-07, CP-18, CP-19 y CP-20
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  AHORA, base, CONTRASENA, fijarReloj, JUEVES, MIERCOLES, pedir, registrar, registrarConRol, reservar, VIERNES
} from './apoyo.js'

const { token } = await registrarConRol('personal')

// Reserva de un cliente sin cuenta, salvo que se indique cliente_id
const registrarReserva = (cambios) => pedir('POST', '/api/personal/reservas', {
  token,
  cuerpo: { nombre: 'Rosa Teléfono', telefono: '0981234567', fecha: JUEVES, hora: '13:00', personas: 2, origen: 'telefono', ...cambios }
})
const cambiarEstado = (codigo, estado, motivo) =>
  pedir('PATCH', `/api/personal/reservas/${codigo}/estado`, { token, cuerpo: { estado, motivo } })

const notificaciones = async (codigo) => (await base.query(
  "SELECT canal FROM notificaciones n JOIN reservas r ON r.id = n.reserva_id WHERE r.codigo = $1 ORDER BY canal", [codigo]
)).rows.map((fila) => fila.canal)

test('Solo entran personal y administrador', async () => {
  const cliente = await registrar()
  const admin = await registrarConRol('administrador')
  for (const ruta of ['reservas', 'resumen-dia', 'alertas-inasistencia', 'reservas-por-reubicar', 'clientes']) {
    assert.equal((await pedir('GET', `/api/personal/${ruta}`)).estado, 401, ruta)
    assert.equal((await pedir('GET', `/api/personal/${ruta}`, { token: cliente.token })).estado, 403, ruta)
    assert.equal((await pedir('GET', `/api/personal/${ruta}`, { token })).estado, 200, ruta)
    assert.equal((await pedir('GET', `/api/personal/${ruta}`, { token: admin.token })).estado, 200, ruta)
  }
  const intento = await pedir('POST', '/api/personal/reservas', { token: cliente.token, cuerpo: {} })
  assert.equal(intento.estado, 403)
})

test('CP-18: reserva telefónica sin cuenta, pendiente y sin notificaciones', async () => {
  const { estado, reserva } = await registrarReserva({ observaciones: 'Llamó por la mañana' })
  assert.equal(estado, 201)
  assert.deepEqual(
    [reserva.estado, reserva.nombre_contacto, reserva.telefono_contacto, reserva.origen],
    ['pendiente', 'Rosa Teléfono', '0981234567', 'telefono'])
  assert.deepEqual(await notificaciones(reserva.codigo), [])
})

test('RF-32: reserva para un cliente con cuenta, buscado por nombre, teléfono o correo', async () => {
  const { usuario } = await registrar()
  const { clientes } = await pedir('GET', `/api/personal/clientes?busqueda=${usuario.correo}`, { token })
  // El personal no ve el correo (RNF-06); el administrador sí, porque es el dato único (RF-52)
  assert.deepEqual(clientes, [{ id: usuario.id, nombre: usuario.nombre, telefono: usuario.telefono, estado: 'activo', correo: null }])
  const admin = await registrarConRol('administrador')
  const comoAdmin = await pedir('GET', `/api/personal/clientes?busqueda=${usuario.correo}`, { token: admin.token })
  assert.equal(comoAdmin.clientes[0].correo, usuario.correo)

  const { estado, reserva } = await registrarReserva({ cliente_id: usuario.id, nombre: undefined, telefono: undefined, origen: 'presencial' })
  assert.equal(estado, 201)
  assert.deepEqual([reserva.estado, reserva.nombre_contacto, reserva.origen], ['pendiente', usuario.nombre, 'presencial'])
  assert.deepEqual(await notificaciones(reserva.codigo), ['correo', 'in_app'])
})

test('Al registrar: datos incompletos, 11 personas (CP-04) y menos de 2 horas', async () => {
  const casos = [
    [{ nombre: '' }, /nombre y un teléfono/],
    [{ telefono: 'abc' }, /nombre y un teléfono/],
    [{ hora: '1pm' }, /Indica la fecha/],
    [{ zona: 'Azotea' }, /zona no existe/],
    [{ origen: 'cliente' }, /telefónico o presencial/],
    [{ personas: 11 }, /máximo es de 10/],
    [{ fecha: MIERCOLES, hora: '11:30' }, /No se reciben reservas/]
  ]
  for (const [cambios, mensaje] of casos) {
    const respuesta = await registrarReserva(cambios)
    assert.equal(respuesta.estado, 400, respuesta.mensaje)
    assert.match(respuesta.mensaje, mensaje)
  }
  // El reloj está a las 10:00: a las 12:00 sí alcanza; si son las 10:30, ya no
  await fijarReloj(`${MIERCOLES} 10:30`)
  assert.match((await registrarReserva({ fecha: MIERCOLES, hora: '12:00' })).mensaje, /al menos 2 horas/)
  await fijarReloj(AHORA)
})

test('CA-07: ver el día, confirmar, registrar la llegada y corregir', async () => {
  const { reserva: { codigo } } = await registrarReserva({ fecha: MIERCOLES, hora: '13:00' })
  await registrarReserva({ fecha: MIERCOLES, hora: '12:30' })

  // RF-31: por hora y, dentro de la hora, por mesa
  const dia = await pedir('GET', `/api/personal/reservas?fecha=${MIERCOLES}`, { token })
  const orden = dia.reservas.map((r) => `${r.hora} ${String(r.mesa).padStart(2, '0')}`)
  assert.deepEqual(orden, [...orden].sort())
  assert.ok(dia.reservas.every((r) => r.fecha === MIERCOLES))

  const { resumen } = await pedir('GET', '/api/personal/resumen-dia', { token })
  assert.deepEqual([resumen.reservas_activas_hoy, resumen.comensales_hoy, resumen.mesas_reservadas_hoy], [2, 4, 2])

  assert.equal((await cambiarEstado(codigo, 'completada')).estado, 409) // primero hay que confirmarla
  for (const estado of ['confirmada', 'completada', 'confirmada']) {
    assert.equal((await cambiarEstado(codigo, estado)).reserva.estado, estado)
  }
  assert.equal((await cambiarEstado(codigo, undefined)).estado, 400)
  assert.equal((await cambiarEstado('RES-20270310-9999', 'confirmada')).estado, 404)
})

test('RF-39: filtros por estado, zona y cliente', async () => {
  const { reserva } = await registrarReserva({ nombre: 'Zoila Filtro', fecha: VIERNES, zona: 'Terraza' })
  const filtrar = async (filtros) =>
    (await pedir('GET', `/api/personal/reservas?${new URLSearchParams(filtros)}`, { token })).reservas.map((r) => r.codigo)

  assert.deepEqual(await filtrar({ cliente: 'zoila' }), [reserva.codigo])
  assert.deepEqual(await filtrar({ cliente: reserva.codigo }), [reserva.codigo])
  assert.deepEqual(await filtrar({ fecha: VIERNES, estado: 'pendiente', zona: 'Terraza' }), [reserva.codigo])
  assert.deepEqual(await filtrar({ fecha: VIERNES, zona: 'Interior' }), [])
  assert.deepEqual(await filtrar({ fecha: VIERNES, estado: 'cancelada' }), [])
  assert.equal((await pedir('GET', '/api/personal/reservas?fecha=hoy', { token })).estado, 400)
})

test('RF-34: modifica y cancela sin límite de tiempo; cancelar exige motivo', async () => {
  const cliente = await registrar()
  const { codigo } = await reservar(cliente.token, { fecha: MIERCOLES, hora: '18:00', personas: 2 })
  const ruta = `/api/personal/reservas/${codigo}`
  await fijarReloj(`${MIERCOLES} 17:30`)

  // A media hora, el cliente ya no puede; el personal sí
  assert.equal((await pedir('PATCH', `/api/reservas/${codigo}/cancelar`, { token: cliente.token })).estado, 409)
  const modificada = await pedir('PUT', ruta, { token, cuerpo: { fecha: MIERCOLES, hora: '18:00', personas: 4 } })
  assert.equal(modificada.reserva.personas, 4)
  assert.equal((await pedir('PUT', ruta, { token, cuerpo: { fecha: MIERCOLES } })).estado, 400)

  const sinMotivo = await cambiarEstado(codigo, 'cancelada', '  ')
  assert.deepEqual([sinMotivo.estado, sinMotivo.mensaje], [400, 'Indica el motivo de la cancelación.'])
  assert.equal((await cambiarEstado(codigo, 'cancelada', 'Se dañó la cocina')).reserva.estado, 'cancelada')
  const { rows } = await base.query(
    "SELECT valor_nuevo ->> 'motivo' AS motivo FROM auditoria a JOIN reservas r ON r.id = a.reserva_id WHERE r.codigo = $1 AND accion = 'reserva_cancelada'", [codigo])
  assert.equal(rows[0].motivo, 'Se dañó la cocina')
  await fijarReloj(AHORA)
})

test('RF-37: reasigna a una de las mesas disponibles', async () => {
  const { reserva } = await registrarReserva({ fecha: VIERNES, hora: '19:00', personas: 4, zona: 'Interior' })
  const ruta = `/api/personal/reservas/${reserva.codigo}`
  const { mesas } = await pedir('GET', `${ruta}/mesas-disponibles`, { token })
  assert.deepEqual(mesas.map((m) => m.numero), [8, 9, 10]) // de 4, en Interior y sin la mesa 7, que ya tiene

  const movida = await pedir('PATCH', `${ruta}/mesa`, { token, cuerpo: { mesa_id: mesas[0].id } })
  assert.equal(movida.reserva.mesa, 8)

  const { rows: [chica] } = await base.query('SELECT id FROM mesas WHERE numero = 1')
  const rechazo = await pedir('PATCH', `${ruta}/mesa`, { token, cuerpo: { mesa_id: chica.id } })
  assert.equal(rechazo.estado, 400)
  assert.match(rechazo.mensaje, /es para 2 personas/)
  assert.equal((await pedir('PATCH', `${ruta}/mesa`, { token, cuerpo: {} })).estado, 400)
  assert.equal((await pedir('GET', '/api/personal/reservas/RES-20270310-9999/mesas-disponibles', { token })).estado, 404)
})

test('CP-19: "No asistió" a los 10 min se rechaza y a los 16 se acepta', async () => {
  const cliente = await registrar()
  const { codigo } = await reservar(cliente.token, { fecha: MIERCOLES, hora: '14:00', personas: 2 })

  await fijarReloj(`${MIERCOLES} 14:10`)
  const antes = await cambiarEstado(codigo, 'no_asistio')
  assert.equal(antes.estado, 409)
  assert.match(antes.mensaje, /15 minutos/)

  await fijarReloj(`${MIERCOLES} 14:16`)
  assert.equal((await cambiarEstado(codigo, 'no_asistio')).reserva.estado, 'no_asistio')
  // Llegó tarde: se corrige
  assert.equal((await cambiarEstado(codigo, 'completada')).reserva.estado, 'completada')
  await fijarReloj(AHORA)
})

test('CP-20: 3 inasistencias generan una alerta y el cliente sigue activo', async () => {
  const { usuario, token: tokenCliente } = await registrar()
  const alertas = async () =>
    (await pedir('GET', '/api/personal/alertas-inasistencia', { token })).alertas.filter((a) => a.usuario_id === usuario.id)

  for (const hora of ['12:00', '14:00', '18:00']) {
    assert.deepEqual(await alertas(), [])
    const { codigo } = await reservar(tokenCliente, { fecha: MIERCOLES, hora, personas: 2 })
    await fijarReloj(`${MIERCOLES} 21:00`)
    assert.equal((await cambiarEstado(codigo, 'no_asistio')).estado, 200)
    await fijarReloj(AHORA)
  }

  const [alerta] = await alertas()
  assert.deepEqual([alerta.nombre, alerta.inasistencias, alerta.estado], [usuario.nombre, 3, 'activo'])
  const ingreso = await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo: usuario.correo, contrasena: CONTRASENA } })
  assert.equal(ingreso.estado, 200)
})
