// CP-13: solicitudes simultáneas con conexiones distintas, como api-web y api-mobile.
// Estas pruebas confirman sus transacciones; cada una usa una fecha propia.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { crearBase, crearUsuario, reservar } from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.cerrar())

const activas = async (fecha) => (await base.pool.query(
  "SELECT codigo FROM reservas WHERE fecha = $1 AND estado IN ('pendiente', 'confirmada')", [fecha])).rows.length

// Confirma desde una tercera conexión que la sesión está detenida por un bloqueo
const esperarBloqueo = async (pid) => {
  for (let i = 0; i < 100; i += 1) {
    const { rows } = await base.duenio.query('SELECT wait_event_type FROM pg_stat_activity WHERE pid = $1', [pid])
    if (rows[0]?.wait_event_type === 'Lock') return
    await esperar(20)
  }
  assert.fail('La segunda conexión no llegó a esperar el bloqueo')
}

// A reserva sin confirmar, B lo intenta y queda esperando; después A termina con "final"
const enfrentar = async ({ usuarioA, usuarioB, pedidoA, pedidoB, final }) => {
  const a = await base.pool.connect()
  const b = await base.pool.connect()
  try {
    const pidB = (await b.query('SELECT pg_backend_pid() AS pid')).rows[0].pid
    await a.query('BEGIN')
    await b.query('BEGIN')
    await reservar(a, usuarioA, ...pedidoA)
    const intentoB = reservar(b, usuarioB, ...pedidoB).then((reserva) => ({ reserva }), (error) => ({ error }))
    await esperarBloqueo(pidB)
    await a.query(final)
    const resultado = await intentoB
    await b.query('COMMIT')
    return resultado
  } finally {
    a.release()
    b.release()
  }
}

test('CP-13: dos clientes piden la última mesa a la vez y solo uno la obtiene', async () => {
  const pedido = ['2027-03-16', '19:00', 8]
  const { error } = await enfrentar({
    usuarioA: await crearUsuario(base.pool), usuarioB: await crearUsuario(base.pool),
    pedidoA: pedido, pedidoB: pedido, final: 'COMMIT'
  })
  assert.equal(error.code, 'P0001')
  assert.equal(error.detail, 'RN-01')
  assert.equal(await activas('2027-03-16'), 1)
})

test('CP-13: si el primero no termina su reserva, el segundo obtiene la mesa', async () => {
  const pedido = ['2027-03-17', '19:00', 8]
  const { reserva } = await enfrentar({
    usuarioA: await crearUsuario(base.pool), usuarioB: await crearUsuario(base.pool),
    pedidoA: pedido, pedidoB: pedido, final: 'ROLLBACK'
  })
  assert.equal(reserva.estado, 'confirmada')
  assert.equal(await activas('2027-03-17'), 1)
})

test('CP-13: 10 conexiones a la vez por la última mesa, 10 rondas', async () => {
  const usuarios = []
  for (let i = 0; i < 10; i += 1) usuarios.push(await crearUsuario(base.pool))
  for (let ronda = 0; ronda < 10; ronda += 1) {
    const resultados = await Promise.allSettled(
      usuarios.map((usuario) => reservar(base.pool, usuario, '2027-03-18', '19:00', 8)))
    assert.equal(resultados.filter((r) => r.status === 'fulfilled').length, 1)
    for (const { reason } of resultados.filter((r) => r.status === 'rejected')) assert.equal(reason.detail, 'RN-01')
    await base.pool.query("UPDATE reservas SET estado = 'cancelada' WHERE fecha = '2027-03-18'")
  }
})

test('Con mesas para todos, 10 solicitudes a la vez obtienen mesas y códigos distintos', async () => {
  const usuarios = []
  for (let i = 0; i < 10; i += 1) usuarios.push(await crearUsuario(base.pool))
  const reservas = await Promise.all(usuarios.map((usuario) => reservar(base.pool, usuario, '2027-03-19', '19:00', 2)))
  assert.equal(new Set(reservas.map((r) => r.mesa)).size, 10)
  assert.equal(new Set(reservas.map((r) => r.codigo)).size, 10)
})

test('RN-11: el mismo cliente desde dos conexiones no supera el límite de 3', async () => {
  const usuario = await crearUsuario(base.pool)
  await reservar(base.pool, usuario, '2027-03-20', '13:00', 2)
  await reservar(base.pool, usuario, '2027-03-21', '13:00', 2)
  const { error } = await enfrentar({
    usuarioA: usuario, usuarioB: usuario,
    pedidoA: ['2027-03-23', '13:00', 2], pedidoB: ['2027-03-24', '13:00', 2], final: 'COMMIT'
  })
  assert.equal(error.detail, 'RN-11')
})

test('RN-01: aunque se salten las rutinas, la restricción rechaza el solapamiento', async () => {
  const insertar = (codigo, inicio, fin) => base.pool.query(
    `INSERT INTO reservas (codigo, nombre_contacto, telefono_contacto, mesa_id, fecha, hora_inicio, hora_fin,
                           numero_personas, estado, origen)
     VALUES ($1, 'Prueba', '099', 1, '2027-03-25', $2, $3, 2, 'confirmada', 'telefono')`, [codigo, inicio, fin])
  const resultados = await Promise.allSettled([insertar('X-1', '18:00', '19:30'), insertar('X-2', '19:00', '20:30')])
  const rechazados = resultados.filter((r) => r.status === 'rejected')
  assert.equal(rechazados.length, 1)
  assert.equal(rechazados[0].reason.code, '23P01')
})
