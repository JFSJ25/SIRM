// CP-27, RNF-16 y RNF-31 en la API móvil, igual que en api-web: disponibilidad en 2 s o menos (95 %)
// con 10 usuarios a la vez y unas 100 reservas,
// y menos de 200 MB de memoria
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { leerSql } from '../../schemas/pruebas/apoyo.js'
import { base, JUEVES, pedir, VIERNES } from './apoyo.js'

await base.query(await leerSql('datos_prueba.sql'))

const USUARIOS = 10
const CONSULTAS = 20 // por usuario, una detrás de otra

test('CP-27: disponibilidad con 10 usuarios a la vez en la API móvil', async () => {
  const { rows: [{ reservas }] } = await base.query('SELECT count(*)::int AS reservas FROM reservas')
  assert.ok(reservas >= 85, `hay ${reservas} reservas`)

  const tokens = []
  for (let i = 1; i <= USUARIOS; i++) {
    const correo = `cliente${String(i).padStart(2, '0')}@sirm.test`
    tokens.push((await pedir('POST', '/api/auth/ingresar', { cuerpo: { correo, contrasena: 'Sirm2026*' } })).token)
  }

  const tiempos = []
  const usarSistema = async (token) => {
    for (let i = 0; i < CONSULTAS; i++) {
      const fecha = i % 2 ? JUEVES : VIERNES
      const personas = 1 + i % 10
      const inicio = performance.now()
      const { estado } = await pedir('GET', `/api/disponibilidad?fecha=${fecha}&personas=${personas}`, { token })
      tiempos.push(performance.now() - inicio)
      assert.equal(estado, 200)
    }
  }
  await Promise.all(tokens.map(usarSistema))

  // El 95 % de las consultas tardó esto o menos
  tiempos.sort((a, b) => a - b)
  const percentil95 = tiempos[Math.ceil(tiempos.length * 0.95) - 1]
  console.log(`${tiempos.length} consultas con ${reservas} reservas: 95 % en ${Math.round(percentil95)} ms, máximo ${Math.round(tiempos.at(-1))} ms`)
  assert.ok(percentil95 <= 2000)

  // RNF-31: memoria del proceso al terminar la carga. Incluye la API y también las pruebas que la usan,
  // así que la de la API sola es menor
  const memoria = Math.round(process.memoryUsage().rss / 1024 / 1024)
  console.log(`Memoria del proceso (API y pruebas): ${memoria} MB`)
  assert.ok(memoria < 200, `usa ${memoria} MB`)
})
