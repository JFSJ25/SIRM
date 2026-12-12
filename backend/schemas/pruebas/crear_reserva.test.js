import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  INTERIOR, JUEVES, MIERCOLES, VIERNES,
  cambiarEstado, crearBase, crearUsuario, enTransaccion, fijarHora, filaReserva, horarios, rechaza, reservar, reservarPersonal
} from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.cerrar())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base.pool, prueba))

caso('CP-01: confirmada, con la menor mesa suficiente y código único', async (bd) => {
  const a = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 4)
  const b = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 3)
  assert.equal(a.estado, 'confirmada')
  assert.equal(a.codigo, 'RES-20270311-0001')
  assert.equal(b.codigo, 'RES-20270311-0002')

  const { rows } = await bd.query(
    'SELECT m.capacidad FROM reservas r JOIN mesas m ON m.id = r.mesa_id WHERE r.codigo = ANY ($1)', [[a.codigo, b.codigo]])
  assert.deepEqual(rows.map((r) => r.capacidad), [4, 4])
  assert.notEqual(a.mesa, b.mesa)
})

caso('CP-01: si las mesas de 4 no están, usa la siguiente capacidad', async (bd) => {
  await bd.query('UPDATE mesas SET activa = false WHERE capacidad = 4')
  const { mesa } = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 4)
  assert.equal((await bd.query('SELECT capacidad FROM mesas WHERE numero = $1', [mesa])).rows[0].capacidad, 6)
})

caso('RF-25, RF-27 y RN-21: notifica por la app y por correo, y audita', async (bd) => {
  const { id } = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2, INTERIOR, '  Cumpleaños  ')
  const { rows } = await bd.query('SELECT canal, estado, destinatario FROM notificaciones WHERE reserva_id = $1 ORDER BY canal', [id])
  assert.deepEqual(rows.map((n) => [n.canal, n.estado]), [['correo', 'pendiente'], ['in_app', 'enviada']])
  assert.match(rows[0].destinatario, /@sirm\.test$/)

  const { rows: [auditoria] } = await bd.query('SELECT * FROM auditoria WHERE reserva_id = $1', [id])
  assert.equal(auditoria.accion, 'reserva_creada')
  assert.equal(auditoria.valor_nuevo.observaciones, 'Cumpleaños')
  assert.ok(!('telefono_contacto' in auditoria.valor_nuevo))
})

caso('CP-03: solapamiento parcial con la única mesa apta', async (bd) => {
  // 8 personas: solo sirve la mesa 18. Ocupada de 18:00 a 20:00
  await reservar(bd, await crearUsuario(bd), JUEVES, '18:00', 8)
  const otro = await crearUsuario(bd)
  await rechaza(bd, 'RN-01', /No hay mesas/, () => reservar(bd, otro, JUEVES, '19:00', 8))
  assert.deepEqual((await horarios(bd, JUEVES, 8)).horas.filter((h) => h >= '18:00'), ['20:00'])
  // Contigua: empieza cuando termina la otra
  await reservar(bd, otro, JUEVES, '20:00', 8)
})

caso('CP-04: 11 personas se rechaza con el máximo, por cualquier canal', async (bd) => {
  const cliente = await crearUsuario(bd)
  const personal = await crearUsuario(bd, 'personal')
  assert.match((await horarios(bd, JUEVES, 11)).mensaje, /máximo es de 10 personas.*contacta al restaurante/)
  await rechaza(bd, 'RN-10', /máximo es de 10/, () => reservar(bd, cliente, JUEVES, '13:00', 11))
  await rechaza(bd, 'RN-10', /máximo es de 10/, () => reservarPersonal(bd, personal, JUEVES, '13:00', 11))
})

caso('CP-10: 6 personas duran 90 min y 7 duran 120', async (bd) => {
  assert.equal((await reservar(bd, await crearUsuario(bd), JUEVES, '18:00', 6)).hora_fin, '19:30')
  assert.equal((await reservar(bd, await crearUsuario(bd), JUEVES, '18:00', 7)).hora_fin, '20:00')
})

caso('CP-14: la cuarta reserva activa se rechaza, también si la registra el personal', async (bd) => {
  const cliente = await crearUsuario(bd)
  const personal = await crearUsuario(bd, 'personal')
  await reservar(bd, cliente, JUEVES, '13:00', 2)
  await reservar(bd, cliente, JUEVES, '19:00', 2)
  const tercera = await reservar(bd, cliente, VIERNES, '13:00', 2)
  await rechaza(bd, 'RN-11', /máximo de 3 reservas/, () => reservar(bd, cliente, VIERNES, '19:00', 2))
  await rechaza(bd, 'RN-11', /máximo de 3/, () => reservarPersonal(bd, personal, VIERNES, '19:00', 2, { usuario: cliente }))

  await cambiarEstado(bd, personal, tercera.codigo, 'cancelada', 'Prueba')
  await reservar(bd, cliente, VIERNES, '19:00', 2)
})

caso('RN-11: una reserva que ya terminó y nadie cerró no ocupa cupo', async (bd) => {
  const cliente = await crearUsuario(bd)
  await reservar(bd, cliente, MIERCOLES, '13:00', 2)
  await reservar(bd, cliente, VIERNES, '13:00', 2)
  await reservar(bd, cliente, VIERNES, '19:00', 2)
  await fijarHora(bd, '2027-03-11 09:00')
  await reservar(bd, cliente, JUEVES, '19:00', 2)
})

caso('RN-25: el cliente no tiene dos reservas solapadas', async (bd) => {
  const cliente = await crearUsuario(bd)
  await reservar(bd, cliente, JUEVES, '18:00', 2)
  await rechaza(bd, 'RN-25', /otra reserva activa/, () => reservar(bd, cliente, JUEVES, '19:00', 2))
})

caso('RN-16, RN-22 y RN-23: cuenta inactiva, zona inexistente y observaciones largas', async (bd) => {
  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-23', /máximo de 200/, () => reservar(bd, cliente, JUEVES, '13:00', 2, null, 'x'.repeat(201)))
  await rechaza(bd, 'RN-22', /zona indicada no existe/, () => horarios(bd, JUEVES, 2, 99))
  await rechaza(bd, 'RN-22', /zona indicada no existe/, () => reservar(bd, cliente, JUEVES, '13:00', 2, 99))
  await bd.query("UPDATE usuarios SET estado = 'inactivo' WHERE id = $1", [cliente])
  await rechaza(bd, 'RN-16', /inactiva/, () => reservar(bd, cliente, JUEVES, '13:00', 2))
})

caso('Base de CP-18: reserva telefónica sin cuenta, pendiente y sin notificaciones', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const reserva = await reservarPersonal(bd, personal, JUEVES, '13:00', 2)
  assert.equal(reserva.estado, 'pendiente')
  assert.equal(reserva.nombre_contacto, 'Rosa Teléfono')
  assert.equal((await filaReserva(bd, reserva.codigo)).usuario_id, null)
  const { rows } = await bd.query('SELECT 1 FROM notificaciones WHERE reserva_id = $1', [reserva.id])
  assert.equal(rows.length, 0)

  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-16', /No tienes permiso/, () => reservarPersonal(bd, cliente, JUEVES, '13:00', 2))
})

caso('RN-12: una reserva completada ocupa la mesa hasta su fin; la inasistencia la libera', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo } = await reservar(bd, await crearUsuario(bd), MIERCOLES, '18:00', 8)
  await fijarHora(bd, '2027-03-10 16:30')
  await cambiarEstado(bd, personal, codigo, 'completada')
  assert.ok(!(await horarios(bd, MIERCOLES, 8)).horas.includes('19:00'))
  await fijarHora(bd, '2027-03-10 18:20')
  await cambiarEstado(bd, personal, codigo, 'no_asistio')
  await fijarHora(bd, '2027-03-10 16:30')
  assert.ok((await horarios(bd, MIERCOLES, 8)).horas.includes('19:00'))
})

caso('BD-04: el contador sigue después de 9999 sin repetir', async (bd) => {
  const { codigo } = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2)
  await bd.query("UPDATE reservas SET codigo = 'RES-20270311-9999' WHERE codigo = $1", [codigo])
  assert.equal((await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2)).codigo, 'RES-20270311-10000')
  assert.equal((await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2)).codigo, 'RES-20270311-10001')
})
