// RF-07: el cliente elimina su cuenta y el historial queda sin identificarlo.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  JUEVES, cancelar, crearBase, crearUsuario, enTransaccion, filaReserva, rechaza, reservar
} from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.end())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base, prueba))

const eliminar = (bd, usuario) => bd.query('SELECT sp_eliminar_cuenta($1)', [usuario])
const filaUsuario = async (bd, id) => (await bd.query('SELECT * FROM usuarios WHERE id = $1', [id])).rows[0]

caso('RF-07: con una reserva próxima no se puede eliminar', async (bd) => {
  const cliente = await crearUsuario(bd)
  const antes = await filaUsuario(bd, cliente)
  await reservar(bd, cliente, JUEVES, '19:00', 2)
  await rechaza(bd, 'RF-07', /Cancela tus próximas reservas/, () => eliminar(bd, cliente))
  assert.deepEqual(await filaUsuario(bd, cliente), antes)
})

caso('RF-07: sin reservas próximas anonimiza la cuenta y conserva el historial', async (bd) => {
  const cliente = await crearUsuario(bd)
  const antes = await filaUsuario(bd, cliente)
  const otro = await crearUsuario(bd)
  const ajena = await reservar(bd, otro, JUEVES, '13:00', 2)
  const { id, codigo } = await reservar(bd, cliente, JUEVES, '19:00', 2, null, 'Cumpleaños de Ana')
  await cancelar(bd, cliente, codigo)

  await eliminar(bd, cliente)

  const despues = await filaUsuario(bd, cliente)
  assert.equal(despues.estado, 'inactivo')
  assert.equal(despues.telefono, null)
  for (const campo of ['nombre', 'correo', 'contrasena_hash']) assert.notEqual(despues[campo], antes[campo])

  const reserva = await filaReserva(bd, codigo)
  assert.deepEqual([reserva.estado, reserva.nombre_contacto, reserva.telefono_contacto, reserva.observaciones],
    ['cancelada', 'Cuenta eliminada', '-', null])
  const contar = async (tabla, columna, valor) =>
    (await bd.query(`SELECT count(*)::int AS total FROM ${tabla} WHERE ${columna} = $1`, [valor])).rows[0].total
  assert.equal(await contar('auditoria', 'reserva_id', id), 2)
  assert.equal(await contar('notificaciones', 'usuario_id', cliente), 0)

  // Los datos de los demás no cambian
  assert.notEqual((await filaReserva(bd, ajena.codigo)).nombre_contacto, 'Cuenta eliminada')
  assert.ok(await contar('notificaciones', 'usuario_id', otro) > 0)
})

caso('RF-07: el personal no elimina su cuenta', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  await rechaza(bd, 'RN-16', /Solo un cliente/, () => eliminar(bd, personal))
})
