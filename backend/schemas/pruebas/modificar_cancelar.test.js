import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  INTERIOR, JUEVES, MIERCOLES, TERRAZA, VIERNES,
  cancelar, crearBase, crearUsuario, enTransaccion, fijarHora, filaReserva, modificar, rechaza, reservar, reservarPersonal
} from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.cerrar())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base.pool, prueba))

const ultimaAuditoria = async (bd, id) =>
  (await bd.query('SELECT * FROM auditoria WHERE reserva_id = $1 ORDER BY id DESC LIMIT 1', [id])).rows[0]

caso('CP-11: el cliente cancela 3 h antes, no 1 h antes; el personal sí puede', async (bd) => {
  const cliente = await crearUsuario(bd)
  const personal = await crearUsuario(bd, 'personal')
  const primera = await reservar(bd, cliente, MIERCOLES, '19:00', 2)
  await fijarHora(bd, '2027-03-10 16:00')
  assert.equal((await cancelar(bd, cliente, primera.codigo)).estado, 'cancelada')

  const segunda = await reservar(bd, cliente, MIERCOLES, '19:00', 2)
  await fijarHora(bd, '2027-03-10 18:00')
  await rechaza(bd, 'RN-08', /hasta 2 horas antes/, () => cancelar(bd, cliente, segunda.codigo))
  await rechaza(bd, 'RN-08', /hasta 2 horas antes/, () => modificar(bd, cliente, segunda.codigo, JUEVES, '19:00', 2))

  await rechaza(bd, 'RN-09', /motivo/, () => cancelar(bd, personal, segunda.codigo, '   '))
  assert.equal((await cancelar(bd, personal, segunda.codigo, 'Corte de luz')).estado, 'cancelada')
  const auditoria = await ultimaAuditoria(bd, segunda.id)
  assert.equal(auditoria.accion, 'reserva_cancelada')
  assert.deepEqual(auditoria.valor_nuevo, { estado: 'cancelada', motivo: 'Corte de luz' })
})

caso('CP-11: exactamente 2 h antes todavía se puede', async (bd) => {
  const cliente = await crearUsuario(bd)
  const { codigo } = await reservar(bd, cliente, MIERCOLES, '19:00', 2)
  await fijarHora(bd, '2027-03-10 17:00')
  await cancelar(bd, cliente, codigo)
  await rechaza(bd, 'RN-15', /pendiente o confirmada/, () => cancelar(bd, cliente, codigo))
})

caso('CP-12: modifica si hay disponibilidad; si no, la original queda intacta', async (bd) => {
  const cliente = await crearUsuario(bd)
  const { id, codigo } = await reservar(bd, cliente, JUEVES, '18:00', 8)
  await reservar(bd, await crearUsuario(bd), VIERNES, '18:00', 8)

  const antes = await filaReserva(bd, codigo)
  await rechaza(bd, 'RN-20', /original no cambió/, () => modificar(bd, cliente, codigo, VIERNES, '19:00', 8))
  await rechaza(bd, 'RN-03', /16:00/, () => modificar(bd, cliente, codigo, VIERNES, '16:00', 8))
  assert.deepEqual(await filaReserva(bd, codigo), antes)

  const nueva = await modificar(bd, cliente, codigo, VIERNES, '20:00', 7)
  assert.deepEqual([nueva.codigo, nueva.fecha, nueva.hora, nueva.hora_fin, nueva.personas, nueva.estado],
    [codigo, VIERNES, '20:00', '22:00', 7, 'confirmada'])

  // Base de CP-25: auditoría con valor anterior y nuevo
  const auditoria = await ultimaAuditoria(bd, id)
  assert.equal(auditoria.accion, 'reserva_modificada')
  assert.deepEqual([auditoria.valor_anterior.fecha, auditoria.valor_nuevo.fecha], [JUEVES, VIERNES])
})

caso('RF-20: cambia personas y zona sin chocar con su propio horario', async (bd) => {
  const cliente = await crearUsuario(bd)
  const { codigo, mesa } = await reservar(bd, cliente, JUEVES, '19:00', 2, INTERIOR)
  const nueva = await modificar(bd, cliente, codigo, JUEVES, '19:30', 4, TERRAZA)
  assert.notEqual(nueva.mesa, mesa)
  assert.equal(nueva.zona, 'Terraza')
  assert.equal((await filaReserva(bd, codigo)).zona_preferida_id, String(TERRAZA))
})

caso('RN-09: el personal cambia las personas a último momento, pero no mueve la hora sin 2 h', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo } = await reservarPersonal(bd, personal, MIERCOLES, '19:00', 2)
  await fijarHora(bd, '2027-03-10 18:50')
  assert.equal((await modificar(bd, personal, codigo, MIERCOLES, '19:00', 4)).personas, 4)
  await rechaza(bd, 'RN-05', /al menos 2 horas/, () => modificar(bd, personal, codigo, MIERCOLES, '20:00', 4))
  await fijarHora(bd, '2027-03-10 20:30')
  await rechaza(bd, 'RN-05', /ya terminó/, () => modificar(bd, personal, codigo, JUEVES, '19:00', 4))
})

caso('RN-16: la reserva de otro cliente no existe para él', async (bd) => {
  const { codigo } = await reservar(bd, await crearUsuario(bd), JUEVES, '19:00', 2)
  const otro = await crearUsuario(bd)
  await rechaza(bd, 'NO_ENCONTRADA', /no encontrada/, () => cancelar(bd, otro, codigo))
  await rechaza(bd, 'NO_ENCONTRADA', /no encontrada/, () => modificar(bd, otro, codigo, VIERNES, '19:00', 2))
})

caso('RF-37: reasignar respeta capacidad, zona y horario', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const mesaId = async (numero) => (await bd.query('SELECT id FROM mesas WHERE numero = $1', [numero])).rows[0].id
  const reasignar = async (codigo, numero) =>
    (await bd.query('SELECT sp_reasignar_mesa($1, $2, $3) AS r', [personal, codigo, await mesaId(numero)])).rows[0].r

  const a = await reservar(bd, await crearUsuario(bd), JUEVES, '19:00', 4, INTERIOR)
  const b = await reservar(bd, await crearUsuario(bd), JUEVES, '19:30', 4, INTERIOR)
  await rechaza(bd, 'RN-02', /es para 2 personas/, () => reasignar(a.codigo, 1))
  await rechaza(bd, 'RN-22', /zona que eligió/, () => reasignar(a.codigo, 11))
  await rechaza(bd, 'RN-01', /no está disponible/, () => reasignar(a.codigo, b.mesa))
  assert.equal((await reasignar(a.codigo, 10)).mesa, 10)
})
