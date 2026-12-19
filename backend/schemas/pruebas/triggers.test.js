// Triggers: protegen los datos aunque el cambio no pase por las rutinas (RN-02, RN-21)
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { crearBase, crearUsuario, enTransaccion, JUEVES, rechaza, reservar } from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.end())
const caso = (nombre, prueba) => test(nombre, enTransaccion(() => base, prueba))

caso('La fecha de actualización de un parámetro cambia sola', async (bd) => {
  const { rows: [fila] } = await bd.query(`
    UPDATE configuracion SET valor = '20', actualizado_en = '2020-01-01' WHERE clave = 'tolerancia_llegada_minutos'
    RETURNING actualizado_en = now() AS cambio`)
  assert.ok(fila.cambio)
})

caso('RN-21: la auditoría no se modifica ni se elimina', async (bd) => {
  const { id } = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2)
  await rechaza(bd, 'RN-21', /La auditoría no se puede/, () =>
    bd.query("UPDATE auditoria SET accion = 'x' WHERE reserva_id = $1", [id]))
  await rechaza(bd, 'RN-21', /La auditoría no se puede/, () =>
    bd.query('DELETE FROM auditoria WHERE reserva_id = $1', [id]))
})

caso('RN-02: un INSERT o UPDATE directo no deja al grupo en una mesa más chica', async (bd) => {
  const { id } = await reservar(bd, await crearUsuario(bd), JUEVES, '13:00', 2) // mesa de 2
  await rechaza(bd, 'RN-02', /mesa es para 2 personas y la reserva es de 3/, () =>
    bd.query('UPDATE reservas SET numero_personas = 3 WHERE id = $1', [id]))
  await rechaza(bd, 'RN-02', /mesa es para 2 personas y la reserva es de 5/, () =>
    bd.query(`INSERT INTO reservas (codigo, nombre_contacto, telefono_contacto, mesa_id, fecha, hora_inicio, hora_fin,
                                     numero_personas, estado, origen)
              VALUES ('X', 'P', '099', (SELECT id FROM mesas WHERE numero = 1), $1, '18:00', '19:30', 5,
                      'confirmada', 'telefono')`, [JUEVES]))
})
