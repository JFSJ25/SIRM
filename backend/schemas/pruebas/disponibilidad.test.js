import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  AHORA, INTERIOR, JUEVES, LUNES, MIERCOLES, TERRAZA, VIERNES,
  crearBase, crearUsuario, enTransaccion, fijarHora, horarios, rechaza, reservar, reservarPersonal
} from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.cerrar())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base.pool, prueba))

test('El reloj fijo es el esperado', async () => {
  const { rows } = await base.pool.query("SELECT to_char(fn_ahora_local(), 'YYYY-MM-DD HH24:MI') AS ahora")
  assert.equal(rows[0].ahora, AHORA)
})

caso('RF-10: ofrece horarios cada 30 minutos dentro de los turnos', async (bd) => {
  const { horas, mensaje } = await horarios(bd, JUEVES, 2)
  assert.deepEqual(horas, ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
    '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'])
  assert.equal(mensaje, null)
})

caso('CP-02: con la zona ocupada no hay ese horario en ella y se indica la otra', async (bd) => {
  // Las 4 mesas de 4 del interior, todas a las 19:00
  for (let i = 0; i < 4; i += 1) await reservar(bd, await crearUsuario(bd), JUEVES, '19:00', 4, INTERIOR)

  const interior = await horarios(bd, JUEVES, 4, INTERIOR)
  assert.ok(!interior.horas.includes('19:00'))
  const terraza = interior.zonas.find((z) => z.nombre === 'Terraza')
  assert.equal(terraza.id, TERRAZA)
  assert.ok(terraza.horarios.includes('19:00'))

  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-01', /No hay mesas disponibles/, () => reservar(bd, cliente, JUEVES, '19:00', 4, INTERIOR))
})

caso('CP-02: si la zona no tiene ningún horario, el mensaje sugiere la otra', async (bd) => {
  // El interior no tiene mesas para 6
  const { horas, mensaje } = await horarios(bd, JUEVES, 6, INTERIOR)
  assert.deepEqual(horas, [])
  assert.match(mensaje, /No hay horarios en Interior, pero sí en Terraza/)
})

caso('CP-05: el lunes no se atiende', async (bd) => {
  const { horas, mensaje } = await horarios(bd, LUNES, 2)
  assert.deepEqual(horas, [])
  assert.match(mensaje, /no atiende los lunes/)
  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-17', /no atiende los lunes/, () => reservar(bd, cliente, LUNES, '13:00', 2))
})

caso('CP-06: 4 personas a las 20:30 sí, a las 21:00 no', async (bd) => {
  const { horas } = await horarios(bd, JUEVES, 4)
  assert.ok(horas.includes('20:30'))
  assert.ok(!horas.includes('21:00'))
  const cliente = await crearUsuario(bd)
  const reserva = await reservar(bd, cliente, JUEVES, '20:30', 4)
  assert.equal(reserva.hora_fin, '22:00')
  await rechaza(bd, 'RN-03', /21:00 para 4 personas/, () => reservar(bd, cliente, VIERNES, '21:00', 4))
})

caso('CP-07: 8 personas a las 20:30 no se ofrece; el último ingreso es 20:00', async (bd) => {
  const { horas } = await horarios(bd, JUEVES, 8)
  assert.equal(horas.at(-1), '20:00')
  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-03', /20:30 para 8 personas/, () => reservar(bd, cliente, JUEVES, '20:30', 8))
})

caso('CP-08: a las 16:00 está fuera de turno', async (bd) => {
  assert.ok(!(await horarios(bd, JUEVES, 2)).horas.includes('16:00'))
  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-03', /16:00/, () => reservar(bd, cliente, JUEVES, '16:00', 2))
})

caso('CP-09: rechaza fecha pasada, menos de 2 h y más de 30 días, también al personal', async (bd) => {
  const cliente = await crearUsuario(bd)
  const personal = await crearUsuario(bd, 'personal')
  await fijarHora(bd, '2027-03-10 11:01')
  assert.equal((await horarios(bd, MIERCOLES, 2)).horas[0], '13:30')
  assert.deepEqual((await horarios(bd, '2027-03-09', 2)).horas, [])

  for (const crear of [(f, h) => reservar(bd, cliente, f, h, 2), (f, h) => reservarPersonal(bd, personal, f, h, 2)]) {
    await rechaza(bd, 'RN-05', /fecha pasada/, () => crear('2027-03-09', '13:00'))
    await rechaza(bd, 'RN-05', /al menos 2 horas/, () => crear(MIERCOLES, '13:00'))
    await rechaza(bd, 'RN-05', /máximo de 30 días/, () => crear('2027-04-10', '13:00'))
  }
  // Exactamente 2 h y exactamente 30 días sí se aceptan
  await fijarHora(bd, '2027-03-10 11:00')
  await reservar(bd, cliente, MIERCOLES, '13:00', 2)
  await reservar(bd, cliente, '2027-04-09', '13:00', 2)
})

caso('RN-04 y RN-06: no termina después del cierre ni acepta horas intermedias', async (bd) => {
  const cliente = await crearUsuario(bd)
  await rechaza(bd, 'RN-06', /cada 30 minutos/, () => reservar(bd, cliente, JUEVES, '19:10', 2))
  await bd.query("UPDATE horarios_atencion SET hora_cierre = '21:00' WHERE dia_semana = 4")
  assert.equal((await horarios(bd, JUEVES, 2)).horas.at(-1), '19:30')
  await rechaza(bd, 'RN-04', /después del cierre \(21:00\)/, () => reservar(bd, cliente, JUEVES, '20:00', 2))
})

caso('RN-17 (base de CP-22): fecha cerrada, bloqueos y mesas inactivas', async (bd) => {
  const cliente = await crearUsuario(bd)
  await bd.query("INSERT INTO fechas_cerradas VALUES ($1, 'Feriado')", [JUEVES])
  assert.deepEqual((await horarios(bd, JUEVES, 2)).horas, [])
  await rechaza(bd, 'RN-17', /no recibe reservas el 11\/03\/2027/, () => reservar(bd, cliente, JUEVES, '13:00', 2))

  await bd.query(`INSERT INTO bloqueos (fecha_inicio, fecha_fin, hora_inicio, hora_fin, motivo)
                  VALUES ($1, $1, '18:00', '22:00', 'Evento')`, [VIERNES])
  assert.equal((await horarios(bd, VIERNES, 2)).horas.at(-1), '15:30')

  await bd.query("INSERT INTO bloqueos (fecha_inicio, fecha_fin, motivo) VALUES ($1, $1, 'Todo el día')", [VIERNES])
  assert.deepEqual((await horarios(bd, VIERNES, 2)).horas, [])

  // La única mesa de 10, inactiva
  await bd.query('UPDATE mesas SET activa = false WHERE capacidad = 10')
  assert.deepEqual((await horarios(bd, '2027-03-13', 8)).horas, [])
})
