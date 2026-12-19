// Reglas de la administración: mesas, parámetros y reservas afectadas (RF-42, RF-45, RF-48, RF-60)
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  cancelar, crearBase, crearUsuario, enTransaccion, fijarHora, JUEVES, rechaza, reservar, reservarPersonal, TERRAZA, VIERNES
} from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.end())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base, prueba))

const editarMesa = (bd, id, numero, capacidad, zona) =>
  bd.query('CALL sp_editar_mesa($1, $2, $3, $4)', [id, numero, capacidad, zona])
const buscarMesa = async (bd, numero) => (await bd.query('SELECT * FROM mesas WHERE numero = $1', [numero])).rows[0]

caso('RF-42: no reduce la capacidad si una reserva próxima ya no cabe', async (bd) => {
  await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 8) // solo cabe en la mesa 18
  const mesa = await buscarMesa(bd, 18)
  await rechaza(bd, 'RF-42', /reserva próxima para 8 personas/, () => editarMesa(bd, mesa.id, 18, 7, TERRAZA))
  await editarMesa(bd, mesa.id, 20, 8, TERRAZA)
  assert.equal((await buscarMesa(bd, 20)).capacidad, 8)
  await rechaza(bd, 'NO_ENCONTRADA', /Mesa no encontrada/, () => editarMesa(bd, 999, 30, 4, TERRAZA))
})

caso('RF-48: cada parámetro solo acepta números dentro de su rango', async (bd) => {
  const cambiar = (clave, valor) => bd.query('UPDATE configuracion SET valor = $2 WHERE clave = $1', [clave, valor])
  const malos = [['intervalo_horarios_minutos', '0'], ['maximo_personas_reserva', '11'], ['tolerancia_llegada_minutos', '"abc"']]
  for (const [clave, valor] of malos) {
    await bd.query('SAVEPOINT antes')
    await assert.rejects(cambiar(clave, valor), { code: '23514' }, clave)
    await bd.query('ROLLBACK TO SAVEPOINT antes')
  }
  assert.equal((await cambiar('tolerancia_llegada_minutos', '20')).rowCount, 1)
})

caso('RF-45: cuenta las reservas de una mesa, de un rango de fechas y de unas horas', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const primera = await reservarPersonal(bd, personal, JUEVES, '13:00', 8) // de 13:00 a 15:00
  await reservarPersonal(bd, personal, VIERNES, '13:00', 8)
  const contar = async (mesa, desde = null, hasta = null, inicio = null, fin = null) => (await bd.query(
    'SELECT * FROM fn_reservas_futuras_mesa($1, $2, $3, $4, $5)', [mesa, desde, hasta, inicio, fin])).rows.length

  const { id } = await buscarMesa(bd, primera.mesa)
  const { id: otra } = await buscarMesa(bd, 1)
  assert.equal(await contar(id), 2)
  assert.equal(await contar(otra), 0)
  assert.equal(await contar(null, JUEVES, JUEVES), 1)
  assert.equal(await contar(id, JUEVES, JUEVES, '14:00', '16:00'), 1)
  assert.equal(await contar(id, JUEVES, JUEVES, '15:00', '16:00'), 0) // empieza justo cuando la reserva termina
})

caso('RF-41: la cuadrícula marca cada franja libre, reservada o bloqueada', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const reserva = await reservarPersonal(bd, personal, JUEVES, '13:00', 8)
  const mesa1 = await buscarMesa(bd, 1)
  await bd.query(`INSERT INTO bloqueos (mesa_id, fecha_inicio, fecha_fin, hora_inicio, hora_fin, motivo)
                  VALUES ($1, $2, $2, '12:00', '13:00', 'Limpieza')`, [mesa1.id, JUEVES])
  const { rows } = await bd.query('SELECT * FROM fn_cuadricula_mesas($1)', [JUEVES])
  const franjas = (numero, cumple) => rows.filter((f) => f.mesa === numero && cumple(f)).map((f) => f.hora)

  assert.equal(rows.length, 18 * 20) // 18 mesas, de 12:00 a 22:00 cada 30 minutos
  assert.deepEqual(franjas(18, (f) => f.codigo === reserva.codigo), ['13:00', '13:30', '14:00', '14:30'])
  assert.deepEqual(franjas(1, (f) => f.bloqueada), ['12:00', '12:30'])
  // Lunes: no se atiende
  assert.equal((await bd.query("SELECT * FROM fn_cuadricula_mesas('2027-03-15')")).rows.length, 0)
})

caso('RF-54: la ocupación incluye la última franja y no cuenta las vacías', async (bd) => {
  await bd.query("UPDATE horarios_atencion SET hora_cierre = '22:30' WHERE hora_cierre IS NOT NULL")
  const { rows } = await bd.query('SELECT * FROM fn_reporte_ocupacion($1, $1)', [JUEVES])
  assert.equal(rows.at(-1).franja, '22:00')
  assert.ok(rows.every((f) => f.mesas_ocupadas === 0)) // todavía no hay reservas
})

const porReubicar = async (bd) => (await bd.query('SELECT * FROM fn_reservas_por_reubicar()')).rows

caso('RF-60 y RN-26: la reserva de una mesa desactivada se avisa hasta resolverla', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo, mesa } = await reservarPersonal(bd, personal, JUEVES, '13:00', 2)
  const { id } = await buscarMesa(bd, mesa)
  const activar = (activa) => bd.query('UPDATE mesas SET activa = $2 WHERE id = $1', [id, activa])
  assert.deepEqual(await porReubicar(bd), [])

  await activar(false)
  const [aviso] = await porReubicar(bd)
  assert.deepEqual([aviso.codigo, aviso.mesa, aviso.motivo, aviso.hay_mesa], [codigo, mesa, 'Mesa desactivada', true])
  await activar(true)
  assert.deepEqual(await porReubicar(bd), [])

  await activar(false)
  const { id: otra } = await buscarMesa(bd, 10)
  await bd.query('SELECT sp_reasignar_mesa($1, $2, $3)', [personal, codigo, otra])
  assert.deepEqual(await porReubicar(bd), [])
})

caso('RN-26: no se avisan las canceladas ni las que ya terminaron', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo } = await reservarPersonal(bd, personal, JUEVES, '13:00', 2) // hasta las 14:30
  await reservarPersonal(bd, personal, JUEVES, '19:00', 2)
  await bd.query('UPDATE mesas SET activa = false')
  assert.deepEqual((await porReubicar(bd)).map((r) => [r.hora, r.hay_mesa]), [['13:00', false], ['19:00', false]])

  await fijarHora(bd, `${JUEVES} 14:29`)
  assert.equal((await porReubicar(bd)).length, 2)
  await fijarHora(bd, `${JUEVES} 14:30`)
  assert.deepEqual((await porReubicar(bd)).map((r) => r.hora), ['19:00'])
  await fijarHora(bd, `${JUEVES} 10:00`)
  await cancelar(bd, personal, codigo, 'Sin mesa')
  assert.deepEqual((await porReubicar(bd)).map((r) => r.hora), ['19:00'])
})

caso('RN-26: un bloqueo afecta solo a las reservas de su horario, y una fecha cerrada a todas', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { mesa } = await reservarPersonal(bd, personal, JUEVES, '13:00', 8) // mesa 18, de 13:00 a 15:00
  const { id } = await buscarMesa(bd, mesa)
  const bloquear = (mesaId, inicio, fin) => bd.query(
    `INSERT INTO bloqueos (mesa_id, fecha_inicio, fecha_fin, hora_inicio, hora_fin, motivo)
     VALUES ($1, $2, $2, $3, $4, 'Limpieza')`, [mesaId, JUEVES, inicio, fin])
  const avisos = async () => (await porReubicar(bd)).map((r) => [r.motivo, r.hay_mesa])

  await bloquear(id, '15:00', '16:00') // empieza justo cuando la reserva termina
  assert.deepEqual(await avisos(), [])
  await bloquear(id, '14:00', '16:00')
  assert.deepEqual(await avisos(), [['Bloqueo: Limpieza', false]]) // es la única mesa para 8
  await bd.query('DELETE FROM bloqueos')
  await bloquear(null, null, null)
  assert.deepEqual(await avisos(), [['Bloqueo: Limpieza', false]])

  await reservarPersonal(bd, personal, VIERNES, '13:00', 2)
  await bd.query("INSERT INTO fechas_cerradas (fecha, motivo) VALUES ($1, 'Feriado')", [VIERNES])
  assert.deepEqual((await avisos())[1], ['Fecha cerrada: Feriado', false])
})
