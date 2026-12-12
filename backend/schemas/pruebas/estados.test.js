import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  JUEVES, MIERCOLES,
  cambiarEstado, crearBase, crearUsuario, enTransaccion, fijarHora, rechaza, reservar, reservarPersonal
} from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.end())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base, prueba))

caso('CP-19: "No asistió" a los 10 min se rechaza y a los 16 se acepta', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo } = await reservar(bd, await crearUsuario(bd), MIERCOLES, '13:00', 2)
  await fijarHora(bd, '2027-03-10 13:10')
  await rechaza(bd, 'RN-13', /15 minutos/, () => cambiarEstado(bd, personal, codigo, 'no_asistio'))
  await fijarHora(bd, '2027-03-10 13:16')
  assert.equal((await cambiarEstado(bd, personal, codigo, 'no_asistio')).estado, 'no_asistio')
  // Corrección: llegó tarde
  assert.equal((await cambiarEstado(bd, personal, codigo, 'completada')).estado, 'completada')
})

caso('7.1: transiciones y correcciones permitidas y prohibidas', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo } = await reservarPersonal(bd, personal, MIERCOLES, '13:00', 2)
  const pasar = (estado, motivo) => cambiarEstado(bd, personal, codigo, estado, motivo)

  await rechaza(bd, 'RN-15', /no puede pasar a ese estado/, () => pasar('completada'))
  await rechaza(bd, 'RN-15', /no puede pasar a ese estado/, () => pasar('inventado'))
  await rechaza(bd, 'RN-15', /no puede pasar a ese estado/, () => pasar(null))
  await pasar('confirmada')
  await pasar('completada')
  await pasar('confirmada')
  await rechaza(bd, 'RN-09', /motivo/, () => pasar('cancelada'))
  await pasar('cancelada', 'El cliente llamó')
  for (const estado of ['pendiente', 'confirmada', 'completada', 'no_asistio']) {
    await rechaza(bd, 'RN-15', /no puede pasar a ese estado/, () => pasar(estado))
  }
})

caso('RN-18: la llegada se registra el mismo día', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const { codigo } = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2)
  await rechaza(bd, 'RN-18', /mismo día/, () => cambiarEstado(bd, personal, codigo, 'completada'))
})

caso('El cliente solo puede confirmar su reserva pendiente (RF-29)', async (bd) => {
  const personal = await crearUsuario(bd, 'personal')
  const cliente = await crearUsuario(bd)
  const { codigo } = await reservarPersonal(bd, personal, MIERCOLES, '13:00', 2, { usuario: cliente })
  await rechaza(bd, 'RN-16', /Solo el personal/, () => cambiarEstado(bd, cliente, codigo, 'completada'))
  assert.equal((await cambiarEstado(bd, cliente, codigo, 'confirmada')).estado, 'confirmada')
  await rechaza(bd, 'RN-16', /Solo el personal/, () => cambiarEstado(bd, cliente, codigo, 'completada'))
})
