// Reportes, auditoría y cuadrícula de mesas (RF-41, RF-53 a RF-58, CP-25)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { JUEVES, LUNES, pedir, registrar, registrarConRol, reservar, VIERNES } from './apoyo.js'

const { token, usuario: administrador } = await registrarConRol('administrador')
const admin = (ruta) => pedir('GET', `/api/admin/${ruta}`, { token })
const cambiarEstado = (codigo, cuerpo) => pedir('PATCH', `/api/personal/reservas/${codigo}/estado`, { token, cuerpo })
const PERIODO = `desde=${JUEVES}&hasta=${VIERNES}`

// Jueves: una reserva para 8 a las 13:00 y otra cancelada. Viernes: una para 2
const cliente = await registrar()
const grande = await reservar(cliente.token, { fecha: JUEVES, hora: '13:00', personas: 8 })
const cancelada = await reservar(cliente.token, { fecha: JUEVES, hora: '18:00', personas: 2 })
await reservar(cliente.token, { fecha: VIERNES, hora: '13:00', personas: 2 })
await cambiarEstado(cancelada.codigo, { estado: 'cancelada', motivo: 'Se dañó la cocina' })

test('CP-16: reportes y auditoría son solo del administrador', async () => {
  const personal = await registrarConRol('personal')
  for (const ruta of [`reportes/reservas?${PERIODO}`, `reportes/reservas/csv?${PERIODO}`, 'auditoria']) {
    assert.equal((await pedir('GET', `/api/admin/${ruta}`, { token: personal.token })).estado, 403, ruta)
  }
})

test('RF-53: reservas por día y por semana', async () => {
  const { reporte } = await admin(`reportes/reservas?${PERIODO}`)
  assert.deepEqual(reporte, [
    { periodo: JUEVES, total: 2, personas: 10, completadas: 0, no_asistio: 0, canceladas: 1 },
    { periodo: VIERNES, total: 1, personas: 2, completadas: 0, no_asistio: 0, canceladas: 0 }
  ])
  const semanas = (await admin(`reportes/reservas?${PERIODO}&agrupar=semana`)).reporte
  assert.deepEqual(semanas.map((s) => [s.periodo, s.total]), [['2027-03-08', 3]]) // el lunes de esa semana
})

test('RF-54: ocupación por franja', async () => {
  const { reporte } = await admin(`reportes/ocupacion?desde=${JUEVES}&hasta=${JUEVES}`)
  const franja = (hora) => reporte.find((f) => f.franja === hora)
  assert.deepEqual(franja('13:00'), { franja: '13:00', mesas_ocupadas: 1, porcentaje_ocupacion: 5.6 }) // 1 de 18 mesas
  assert.equal(franja('18:00').mesas_ocupadas, 0) // la cancelada no ocupa
})

test('RF-55 y RF-56: cancelaciones y descarga en CSV', async () => {
  const { reporte } = await admin(`reportes/cancelaciones?${PERIODO}`)
  assert.deepEqual(reporte[0], { fecha: JUEVES, total: 2, canceladas: 1, no_asistio: 0 })

  const descargar = async (ruta) => {
    const respuesta = await fetch(`http://localhost:3100/api/admin/reportes/${ruta}`, { headers: { Authorization: `Bearer ${token}` } })
    assert.match(respuesta.headers.get('content-type'), /text\/csv/)
    return Buffer.from(await respuesta.arrayBuffer()).toString('utf8')
  }
  const csv = await descargar(`cancelaciones/csv?${PERIODO}`)
  assert.equal(csv, `﻿fecha;total;canceladas;no_asistio\r\n${JUEVES};2;1;0\r\n${VIERNES};1;0;0\r\n`)
  assert.match(await descargar(`ocupacion/csv?desde=${JUEVES}&hasta=${JUEVES}`), /13:00;1;5,6/)
  assert.match(await descargar('reservas/csv?desde=2020-01-01&hasta=2020-01-02'), /Sin datos/)
})

test('Reportes con datos que no valen', async () => {
  assert.equal((await admin(`reportes/ventas?${PERIODO}`)).estado, 404)
  assert.equal((await admin('reportes/reservas')).estado, 400)
  assert.equal((await admin(`reportes/reservas?desde=${VIERNES}&hasta=${JUEVES}`)).estado, 400)
  assert.equal((await admin(`reportes/reservas?${PERIODO}&agrupar=mes`)).estado, 400)
})

test('RF-57, RF-58 y CP-25: auditoría con el valor anterior y el nuevo', async () => {
  const modificada = await pedir('PUT', `/api/reservas/${grande.codigo}`, {
    token: cliente.token, cuerpo: { fecha: JUEVES, hora: '14:00', personas: 8 }
  })
  assert.equal(modificada.estado, 200)

  const { auditoria } = await admin(`auditoria?reserva=${grande.codigo}`)
  assert.deepEqual(auditoria.map((a) => a.accion), ['reserva_modificada', 'reserva_creada']) // la más reciente primero
  assert.deepEqual([auditoria[0].valor_anterior.hora, auditoria[0].valor_nuevo.hora], ['13:00', '14:00'])
  assert.equal(auditoria[0].actor, cliente.usuario.nombre)

  const delAdmin = (await admin(`auditoria?usuario=${encodeURIComponent(administrador.nombre)}`)).auditoria
  assert.equal(delAdmin.find((a) => a.reserva === cancelada.codigo).valor_nuevo.motivo, 'Se dañó la cocina')

  assert.equal((await admin('auditoria?hasta=2020-01-01')).total, 0)
  assert.ok((await admin('auditoria?desde=2020-01-01')).total >= 5)
  assert.equal((await admin('auditoria?desde=ayer')).estado, 400)
})

test('RF-41: cuadrícula de mesas, para personal y administrador', async () => {
  const personal = await registrarConRol('personal')
  const ver = (fecha, sesion = personal) => pedir('GET', `/api/personal/cuadricula?fecha=${fecha}`, { token: sesion.token })
  const { estado, cuadricula } = await ver(JUEVES)
  assert.equal(estado, 200)
  const deLaReserva = cuadricula.filter((f) => f.codigo === grande.codigo)
  assert.deepEqual(deLaReserva.map((f) => f.hora), ['14:00', '14:30', '15:00', '15:30'])
  assert.ok(!cuadricula.some((f) => f.codigo === cancelada.codigo)) // la cancelada libera la mesa
  assert.equal((await ver(LUNES)).total, 0)
  assert.equal((await ver('hoy')).estado, 400)
  assert.equal((await ver(JUEVES, cliente)).estado, 403)
})
