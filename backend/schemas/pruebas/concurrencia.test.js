// CP-13: dos clientes piden la última mesa a la vez, cada uno con su propia conexión.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { crearBase, crearUsuario, reservar } from './apoyo.js'

let base
before(async () => { base = await crearBase() })
after(() => base.end())

test('CP-13: dos solicitudes simultáneas por la última mesa, solo una la obtiene', async () => {
  const clienteA = await crearUsuario(base)
  const clienteB = await crearUsuario(base)
  // Una conexión por cada API
  const conexionWeb = await base.connect()
  const conexionMovil = await base.connect()

  // 8 personas: solo hay una mesa de 10. Las dos solicitudes salen al mismo tiempo
  const resultados = await Promise.allSettled([
    reservar(conexionWeb, clienteA, '2027-03-16', '19:00', 8),
    reservar(conexionMovil, clienteB, '2027-03-16', '19:00', 8)
  ])
  conexionWeb.release()
  conexionMovil.release()

  const aceptadas = resultados.filter((r) => r.status === 'fulfilled')
  const rechazadas = resultados.filter((r) => r.status === 'rejected')
  assert.equal(aceptadas.length, 1)
  assert.equal(rechazadas.length, 1)
  assert.equal(rechazadas[0].reason.detail, 'RN-01')
})

test('CP-13: con 10 solicitudes a la vez también queda una sola', async () => {
  const clientes = []
  for (let i = 0; i < 10; i += 1) clientes.push(await crearUsuario(base))
  const resultados = await Promise.allSettled(
    clientes.map((cliente) => reservar(base, cliente, '2027-03-17', '19:00', 8)))
  assert.equal(resultados.filter((r) => r.status === 'fulfilled').length, 1)
})

test('RN-01: aunque se inserte sin usar las rutinas, la tabla rechaza el solapamiento', async () => {
  const insertar = (codigo, inicio, fin) => base.query(
    `INSERT INTO reservas (codigo, nombre_contacto, telefono_contacto, mesa_id, fecha, hora_inicio, hora_fin,
                           numero_personas, estado, origen)
     VALUES ($1, 'Prueba', '099', 1, '2027-03-18', $2, $3, 2, 'confirmada', 'telefono')`, [codigo, inicio, fin])
  await insertar('X-1', '18:00', '19:30')
  await assert.rejects(insertar('X-2', '19:00', '20:30'), { code: '23P01' })
})
