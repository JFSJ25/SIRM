// CP-13, CA-02, CA-12 y RNF-23: las dos APIs a la vez sobre la misma base.
// api-mobile corre en el puerto 3101 (dentro de estas pruebas) y api-web en el 3102,
// como un proceso aparte que se levanta aquí y se cierra al terminar.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { API_WEB, CONTRASENA, JUEVES, levantarApiWeb, pedir, registrar, reservar, VIERNES } from './apoyo.js'

let apiWeb
before(async () => { apiWeb = await levantarApiWeb() })
after(() => apiWeb.kill())

// El mismo cliente, con un token de cada API
const sesionEnLasDos = async () => {
  const movil = await registrar()
  const web = await pedir('POST', '/api/auth/ingresar', {
    api: API_WEB, cuerpo: { correo: movil.usuario.correo, contrasena: CONTRASENA }
  })
  assert.equal(web.estado, 200, web.mensaje)
  return { movil: movil.token, web: web.token }
}

test('Las dos APIs responden y trabajan sobre la misma base de pruebas', async () => {
  const web = await (await fetch(`${API_WEB}/`)).json()
  assert.equal(web.mensaje, 'API web SIRM funcionando')
})

test('CP-13 y CA-02: dos clientes piden la última mesa a la vez, uno por cada API', async () => {
  const clienteMovil = await registrar()
  const clienteWeb = await sesionEnLasDos()
  // 8 personas: solo hay una mesa de 10. Las dos solicitudes salen al mismo tiempo
  const reserva = { fecha: JUEVES, hora: '19:00', personas: 8 }
  const respuestas = await Promise.all([
    pedir('POST', '/api/reservas', { token: clienteMovil.token, cuerpo: reserva }),
    pedir('POST', '/api/reservas', { api: API_WEB, token: clienteWeb.web, cuerpo: reserva })
  ])

  const creadas = respuestas.filter((r) => r.estado === 201)
  const rechazadas = respuestas.filter((r) => r.estado === 409)
  assert.equal(creadas.length, 1, respuestas.map((r) => `${r.estado} ${r.mensaje}`).join(' | '))
  assert.equal(rechazadas.length, 1)
  assert.match(rechazadas[0].mensaje, /mesas? (ya )?no (hay|está)|No hay mesas disponibles/)

  // En la base quedó una sola reserva activa en esa mesa
  const { total } = await pedir('GET', '/api/reservas/mias', { token: clienteMovil.token })
  const enWeb = await pedir('GET', '/api/reservas/mias', { api: API_WEB, token: clienteWeb.web })
  assert.equal(total + enWeb.total, 1)
})

test('CA-12 y RNF-23: la misma consulta de disponibilidad da el mismo resultado', async () => {
  const { movil, web } = await sesionEnLasDos()
  for (const parametros of [{ fecha: JUEVES, personas: 4 }, { fecha: JUEVES, personas: 8, zona: 'Interior' }]) {
    const ruta = `/api/disponibilidad?${new URLSearchParams(parametros)}`
    const enMovil = await pedir('GET', ruta, { token: movil })
    const enWeb = await pedir('GET', ruta, { api: API_WEB, token: web })
    assert.deepEqual(enMovil, enWeb)
  }
})

test('CA-12 y RNF-35: una reserva creada en la app se gestiona desde la web', async () => {
  const { movil, web } = await sesionEnLasDos()
  const reserva = await reservar(movil, { fecha: JUEVES, hora: '13:00', personas: 4, zona: 'Interior' })
  const ruta = `/api/reservas/${reserva.codigo}`

  // La web ve exactamente la misma reserva
  assert.deepEqual((await pedir('GET', ruta, { api: API_WEB, token: web })).reserva, reserva)
  assert.equal((await pedir('GET', '/api/reservas/mias', { api: API_WEB, token: web })).total, 1)

  // Se modifica desde la web y la app ve el cambio
  const modificada = await pedir('PUT', ruta, { api: API_WEB, token: web, cuerpo: { fecha: VIERNES, hora: '19:00', personas: 2 } })
  assert.equal(modificada.estado, 200)
  assert.deepEqual((await pedir('GET', ruta, { token: movil })).reserva, modificada.reserva)

  // Y se cancela desde la app
  assert.equal((await pedir('PATCH', `${ruta}/cancelar`, { token: movil })).reserva.estado, 'cancelada')
  assert.equal((await pedir('GET', ruta, { api: API_WEB, token: web })).reserva.estado, 'cancelada')
})

test('CA-12 y RNF-23: las reglas rechazadas dan el mismo mensaje y el mismo código', async () => {
  const { movil, web } = await sesionEnLasDos()
  const enLasDos = async (metodo, ruta, cuerpo) => {
    const enMovil = await pedir(metodo, ruta, { token: movil, cuerpo })
    const enWeb = await pedir(metodo, ruta, { api: API_WEB, token: web, cuerpo })
    assert.deepEqual([enMovil.estado, enMovil.mensaje], [enWeb.estado, enWeb.mensaje], ruta)
    return enMovil
  }

  // RN-10: más de 10 personas
  const grupo = await enLasDos('POST', '/api/reservas', { fecha: JUEVES, hora: '19:00', personas: 11 })
  assert.equal(grupo.estado, 400)

  // RN-11: la cuarta reserva activa
  await reservar(movil, { fecha: JUEVES, hora: '12:00', personas: 2 })
  await reservar(movil, { fecha: JUEVES, hora: '14:00', personas: 2 })
  await reservar(movil, { fecha: VIERNES, hora: '12:00', personas: 2 })
  const cuarta = await enLasDos('POST', '/api/reservas', { fecha: VIERNES, hora: '14:00', personas: 2 })
  assert.equal(cuarta.estado, 409)
  assert.match(cuarta.mensaje, /3 reservas/)

  // Reserva de otro cliente: 404 en las dos
  const otro = await registrar()
  const ajena = await reservar(otro.token, { fecha: VIERNES, hora: '20:00', personas: 2 })
  const buscar = await enLasDos('GET', `/api/reservas/${ajena.codigo}`)
  assert.equal(buscar.estado, 404)
})

test('RNF-41: las contraseñas incorrectas en la web y en la app se suman', async () => {
  const { usuario: { correo } } = await registrar()
  const ingresar = (api, contrasena) => pedir('POST', '/api/auth/ingresar', { api, cuerpo: { correo, contrasena } })
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await ingresar(API_WEB, 'no es esta')).estado, 401)
    assert.equal((await ingresar(undefined, 'no es esta')).estado, 401)
  }
  const [enWeb, enMovil] = [await ingresar(API_WEB, CONTRASENA), await ingresar(undefined, CONTRASENA)]
  assert.deepEqual([enWeb.estado, enWeb.mensaje], [429, enMovil.mensaje])
  assert.equal(enMovil.estado, 429)
})
