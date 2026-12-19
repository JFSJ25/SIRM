// Administración: CA-08, CP-16, CP-21 y CP-22
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { base, CONTRASENA, JUEVES, pedir, registrar, registrarConRol, reservar, VIERNES } from './apoyo.js'

const SABADO = '2027-03-13'
const DOMINGO = '2027-03-14'
const { token } = await registrarConRol('administrador')
const admin = (metodo, ruta, cuerpo) => pedir(metodo, `/api/admin/${ruta}`, { token, cuerpo })

// Horas que ofrece la disponibilidad: lo que cambia con cada ajuste (CA-08)
const horas = async (fecha, personas) => {
  const { horarios = [] } = await pedir('GET', `/api/disponibilidad?fecha=${fecha}&personas=${personas}`, { token })
  return horarios.map((h) => h.hora)
}
const buscarMesa = async (numero) => (await admin('GET', 'mesas')).mesas.find((m) => m.numero === numero)

test('CP-16: solo entra el administrador', async () => {
  const cliente = await registrar()
  const personal = await registrarConRol('personal')
  const rutas = ['mesas', 'zonas', 'horarios', 'turnos', 'configuracion', 'fechas-cerradas', 'bloqueos', 'personal']
  for (const ruta of rutas) {
    assert.equal((await pedir('GET', `/api/admin/${ruta}`)).estado, 401, ruta)
    assert.equal((await pedir('GET', `/api/admin/${ruta}`, { token: cliente.token })).estado, 403, ruta)
    assert.equal((await pedir('GET', `/api/admin/${ruta}`, { token: personal.token })).estado, 403, ruta)
    assert.equal((await admin('GET', ruta)).estado, 200, ruta)
  }
  const intento = await pedir('PUT', '/api/admin/configuracion', { token: personal.token, cuerpo: { parametros: {} } })
  assert.equal(intento.estado, 403)
})

test('RF-42 y CA-08: crear, editar y eliminar mesas', async () => {
  // La única mesa para 8 está ocupada; con otra vuelve a haber lugar
  const cliente = await registrar()
  await reservar(cliente.token, { fecha: JUEVES, hora: '13:00', personas: 8 })
  assert.ok(!(await horas(JUEVES, 8)).includes('13:00'))
  const { estado, mesa } = await admin('POST', 'mesas', { numero: 19, capacidad: 8, zona: 'Interior' })
  assert.equal(estado, 201)
  assert.ok((await horas(JUEVES, 8)).includes('13:00'))

  assert.equal((await admin('PUT', `mesas/${mesa.id}`, { numero: 20, capacidad: 4, zona: 'Terraza' })).estado, 200)
  assert.deepEqual(await buscarMesa(20), { id: mesa.id, numero: 20, capacidad: 4, zona: 'Terraza', activa: true })
  assert.ok(!(await horas(JUEVES, 8)).includes('13:00'))

  const repetida = await admin('POST', 'mesas', { numero: 1, capacidad: 2, zona: 'Interior' })
  assert.deepEqual([repetida.estado, repetida.mensaje], [409, 'Ya existe una mesa con ese número'])
  assert.equal((await admin('POST', 'mesas', { numero: 30, capacidad: 11, zona: 'Interior' })).estado, 400)
  assert.equal((await admin('POST', 'mesas', { numero: 30, capacidad: 4, zona: 'Azotea' })).estado, 400)

  // La mesa 18 tiene una reserva para 8
  const grande = await buscarMesa(18)
  const reducir = await admin('PUT', `mesas/${grande.id}`, { numero: 18, capacidad: 6, zona: 'Terraza' })
  assert.equal(reducir.estado, 409)
  assert.match(reducir.mensaje, /reserva próxima para 8/)

  assert.equal((await admin('DELETE', `mesas/${mesa.id}`)).estado, 200)
  assert.equal((await admin('DELETE', `mesas/${mesa.id}`)).estado, 404)
  assert.equal((await admin('DELETE', 'mesas/abc')).estado, 400)
})

test('No cambia la zona de una mesa si una reserva la pidió', async () => {
  const cliente = await registrar()
  const reserva = await reservar(cliente.token, { fecha: VIERNES, hora: '12:00', personas: 6, zona: 'Terraza' })
  const mesa = await buscarMesa(reserva.mesa)
  const cambio = await admin('PUT', `mesas/${mesa.id}`, { ...mesa, zona: 'Interior' })
  assert.equal(cambio.estado, 409)
  assert.match(cambio.mensaje, /Crea otra mesa/)
})

test('CP-28: la reserva de una mesa desactivada se avisa hasta cambiarla de mesa (RF-60)', async () => {
  const cliente = await registrar()
  const { codigo, mesa: numero } = await reservar(cliente.token, { fecha: VIERNES, hora: '15:00', personas: 2 })
  const { id } = await buscarMesa(numero)
  const avisos = async () => (await pedir('GET', '/api/personal/reservas-por-reubicar', { token }))
    .reservas.filter((r) => r.codigo === codigo)
  assert.deepEqual(await avisos(), [])

  await admin('PATCH', `mesas/${id}/estado`, { activa: false, confirmar: true })
  const [aviso] = await avisos()
  assert.deepEqual([aviso.mesa, aviso.motivo, aviso.hay_mesa], [numero, 'Mesa desactivada', true])

  const ruta = `/api/personal/reservas/${codigo}`
  const { mesas } = await pedir('GET', `${ruta}/mesas-disponibles`, { token })
  assert.equal((await pedir('PATCH', `${ruta}/mesa`, { token, cuerpo: { mesa_id: mesas[0].id } })).estado, 200)
  assert.deepEqual(await avisos(), [])
  await admin('PATCH', `mesas/${id}/estado`, { activa: true })
})

test('CP-21: desactivar una mesa con reservas advierte, y no se puede eliminar', async () => {
  const cliente = await registrar()
  const { codigo, mesa: numero } = await reservar(cliente.token, { fecha: VIERNES, hora: '19:00', personas: 8 })
  const { id } = await buscarMesa(numero)

  const aviso = await admin('PATCH', `mesas/${id}/estado`, { activa: false })
  assert.equal(aviso.estado, 409)
  assert.ok(aviso.reservas.some((r) => r.codigo === codigo))
  assert.equal(aviso.total, aviso.reservas.length)
  assert.equal((await buscarMesa(numero)).activa, true) // todavía no cambió

  assert.equal((await admin('PATCH', `mesas/${id}/estado`, { activa: false, confirmar: true })).mesa.activa, false)
  assert.deepEqual(await horas(VIERNES, 8), []) // CA-08: era la única para 8
  const eliminar = await admin('DELETE', `mesas/${id}`)
  assert.deepEqual(
    [eliminar.estado, eliminar.mensaje],
    [409, 'La mesa tiene reservas o bloqueos: no se puede eliminar, solo desactivar'])
  // La reserva sigue en pie
  assert.equal((await pedir('GET', `/api/reservas/${codigo}`, { token: cliente.token })).reserva.estado, 'confirmada')

  assert.equal((await admin('PATCH', `mesas/${id}/estado`, { activa: true })).estado, 200)
  assert.ok((await horas(VIERNES, 8)).includes('12:00'))
  assert.equal((await admin('PATCH', `mesas/${id}/estado`, {})).estado, 400)
  assert.equal((await admin('PATCH', 'mesas/999/estado', { activa: true })).estado, 404)
})

test('RF-46 y CA-08: el horario de atención cambia la disponibilidad', async () => {
  const { horarios } = await admin('GET', 'horarios')
  assert.deepEqual(horarios[0], { dia_semana: 1, apertura: null, cierre: null }) // empieza por el lunes
  const conJueves = (cambio) => horarios.map((dia) => (dia.dia_semana === 4 ? { ...dia, ...cambio } : dia))

  assert.equal((await admin('PUT', 'horarios', { horarios: conJueves({ cierre: '20:00' }) })).estado, 200)
  assert.equal((await horas(JUEVES, 2)).at(-1), '18:30') // 18:30 + 90 min = cierre
  assert.equal((await admin('PUT', 'horarios', { horarios: conJueves({ apertura: null, cierre: null }) })).estado, 200)
  assert.deepEqual(await horas(JUEVES, 2), [])
  assert.equal((await admin('PUT', 'horarios', { horarios: conJueves({ cierre: '11:00' }) })).estado, 400)
  assert.equal((await admin('PUT', 'horarios', { horarios: [null] })).estado, 400)

  await admin('PUT', 'horarios', { horarios })
  assert.equal((await horas(JUEVES, 2)).at(-1), '20:30')
})

test('RF-47 y CA-08: los turnos cambian la disponibilidad', async () => {
  const turno = { nombre: 'Merienda', hora_inicio: '16:00', ultimo_ingreso: '17:00', personas_min: 1, personas_max: 4 }
  const { estado, turno: creado } = await admin('POST', 'turnos', turno)
  assert.equal(estado, 201)
  assert.ok((await horas(JUEVES, 2)).includes('16:30'))
  assert.ok(!(await horas(JUEVES, 5)).includes('16:30'))

  assert.equal((await admin('PUT', `turnos/${creado.id}`, { ...turno, activo: false })).turno.activo, false)
  assert.ok(!(await horas(JUEVES, 2)).includes('16:30'))

  assert.match((await admin('POST', 'turnos', { ...turno, ultimo_ingreso: '15:00' })).mensaje, /último ingreso/)
  assert.match((await admin('POST', 'turnos', { ...turno, personas_min: 5 })).mensaje, /máximo de personas/)
  assert.equal((await admin('POST', 'turnos', { ...turno, personas_max: 11 })).estado, 400)
  assert.equal((await admin('DELETE', `turnos/${creado.id}`)).estado, 200)
  assert.equal((await admin('DELETE', `turnos/${creado.id}`)).estado, 404)
  assert.equal((await admin('GET', 'turnos')).total, 3)
})

test('RF-48 y CA-08: los parámetros cambian la disponibilidad y respetan su rango', async () => {
  const { configuracion } = await admin('GET', 'configuracion')
  assert.equal(configuracion.length, 17) // zona_horaria no se edita
  const intervalo = configuracion.find((p) => p.clave === 'intervalo_horarios_minutos')
  assert.deepEqual([intervalo.valor, intervalo.minimo, intervalo.maximo], [30, 15, 120])

  const guardar = (parametros) => admin('PUT', 'configuracion', { parametros })
  assert.equal((await guardar({ intervalo_horarios_minutos: 60 })).estado, 200)
  assert.ok(!(await horas(JUEVES, 2)).includes('12:30'))

  // Si un valor está mal, no se guarda ninguno
  const fuera = await guardar({ intervalo_horarios_minutos: 30, maximo_personas_reserva: 11 })
  assert.deepEqual([fuera.estado, fuera.mensaje], [400, 'Algún valor está fuera del rango permitido'])
  assert.ok(!(await horas(JUEVES, 2)).includes('12:30'))
  for (const parametros of [{ intervalo_horarios_minutos: '30' }, { intervalo_horarios_minutos: 30.5 }, {}]) {
    assert.equal((await guardar(parametros)).estado, 400)
  }

  await guardar({ intervalo_horarios_minutos: 30, recordatorio_horas_antes: 0.5, zona_horaria: 5 })
  assert.ok((await horas(JUEVES, 2)).includes('12:30'))
  const { rows } = await base.query("SELECT valor FROM configuracion WHERE clave = 'zona_horaria'")
  assert.equal(rows[0].valor, 'America/Guayaquil')
})

test('RF-49: una fecha cerrada no admite reservas y advierte si ya hay', async () => {
  const cerrar = (cambios) => admin('POST', 'fechas-cerradas', { fecha: SABADO, motivo: 'Feriado', ...cambios })
  assert.equal((await cerrar()).estado, 201)
  const consulta = await pedir('GET', `/api/disponibilidad?fecha=${SABADO}&personas=2`, { token })
  assert.match(consulta.mensaje, /no recibe reservas el 13\/03\/2027/)
  assert.equal((await cerrar()).mensaje, 'Esa fecha ya está cerrada')
  assert.deepEqual((await admin('GET', 'fechas-cerradas')).fechas, [{ fecha: SABADO, motivo: 'Feriado' }])
  assert.equal((await admin('DELETE', `fechas-cerradas/${SABADO}`)).estado, 200)
  assert.equal((await admin('DELETE', `fechas-cerradas/${SABADO}`)).estado, 404)

  const cliente = await registrar()
  await reservar(cliente.token, { fecha: SABADO, hora: '13:00', personas: 2 })
  const aviso = await cerrar()
  assert.deepEqual([aviso.estado, aviso.total], [409, 1])
  assert.equal((await admin('GET', 'fechas-cerradas')).total, 0)
  assert.equal((await cerrar({ motivo: '' })).estado, 400)
})

test('CP-22: bloquear una fecha completa, unas horas o una mesa', async () => {
  const bloqueo = { fecha_inicio: DOMINGO, fecha_fin: DOMINGO, motivo: 'Evento privado' }
  const bloquear = async (cambios) => {
    const respuesta = await admin('POST', 'bloqueos', { ...bloqueo, ...cambios })
    assert.equal(respuesta.estado, 201, respuesta.mensaje)
    return respuesta.bloqueo.id
  }
  const quitar = async (id) => assert.equal((await admin('DELETE', `bloqueos/${id}`)).estado, 200)

  const completo = await bloquear({})
  assert.deepEqual(await horas(DOMINGO, 2), [])
  await quitar(completo)

  const almuerzo = await bloquear({ hora_inicio: '12:00', hora_fin: '17:00' })
  assert.equal((await horas(DOMINGO, 2))[0], '18:00')
  const { bloqueos } = await admin('GET', 'bloqueos')
  assert.deepEqual(bloqueos, [{ id: almuerzo, mesa: null, ...bloqueo, hora_inicio: '12:00', hora_fin: '17:00' }])
  await quitar(almuerzo)

  const { id: mesaId } = await buscarMesa(18)
  const deMesa = await bloquear({ mesa_id: mesaId })
  assert.deepEqual(await horas(DOMINGO, 8), [])
  assert.ok((await horas(DOMINGO, 2)).length > 0)
  await quitar(deMesa)

  // Con una reserva a las 13:00, solo advierte si el bloqueo la toca
  const cliente = await registrar()
  await reservar(cliente.token, { fecha: DOMINGO, hora: '13:00', personas: 2 })
  assert.equal((await admin('POST', 'bloqueos', bloqueo)).total, 1)
  await quitar(await bloquear({ hora_inicio: '18:00', hora_fin: '22:00' }))
  await quitar(await bloquear({ confirmar: true }))

  const malos = [
    { fecha_fin: JUEVES }, { hora_inicio: '12:00' }, { hora_inicio: '14:00', hora_fin: '13:00' }, { motivo: ' ' }, { mesa_id: 'x' }
  ]
  for (const malo of malos) {
    assert.equal((await admin('POST', 'bloqueos', { ...bloqueo, ...malo })).estado, 400)
  }
})

test('RF-51: crear, editar y desactivar al personal', async () => {
  const ingresar = (correo, contrasena) => pedir('POST', '/api/auth/ingresar', { cuerpo: { correo, contrasena } })
  const datos = { nombre: 'Luis Sala', correo: 'luis@sirm.test', contrasena: CONTRASENA }
  const { estado, usuario } = await admin('POST', 'personal', datos)
  assert.equal(estado, 201)
  assert.equal(usuario.contrasena_hash, undefined)
  const sesion = await ingresar(datos.correo, CONTRASENA)
  assert.equal(sesion.usuario.rol, 'personal')

  const repetido = await admin('POST', 'personal', { ...datos, correo: 'LUIS@sirm.test' })
  assert.deepEqual([repetido.estado, repetido.mensaje], [409, 'Ya existe una cuenta con ese correo'])
  assert.equal((await admin('POST', 'personal', { ...datos, contrasena: 'corta' })).estado, 400)
  assert.equal((await admin('POST', 'personal', { ...datos, contrasena: 'Luis Sala 2026 ////////' })).estado, 400)
  assert.equal((await admin('POST', 'personal', { ...datos, contrasena: 'Hermos2026/*/*/*/*' })).estado, 400)
  assert.equal((await admin('PUT', `personal/${usuario.id}`, { ...datos, contrasena: 'Sirm2026/*/*/*/*' })).estado, 400)

  // Sin contraseña conserva la anterior; con contraseña, la cambia
  await admin('PUT', `personal/${usuario.id}`, { nombre: 'Luis Salas', correo: datos.correo })
  assert.equal((await ingresar(datos.correo, CONTRASENA)).usuario.nombre, 'Luis Salas')
  await admin('PUT', `personal/${usuario.id}`, { ...datos, contrasena: 'otra frase bien larga' })
  assert.equal((await ingresar(datos.correo, CONTRASENA)).estado, 401)
  assert.equal((await ingresar(datos.correo, 'otra frase bien larga')).estado, 200)

  // Desactivada pierde el acceso de inmediato, aunque su token no haya vencido
  const entrar = async () => (await pedir('GET', '/api/personal/reservas', { token: sesion.token })).estado
  await admin('PATCH', `usuarios/${usuario.id}/estado`, { estado: 'inactivo' })
  assert.equal(await entrar(), 401)
  assert.ok((await admin('GET', 'personal')).personal.some((p) => p.id === usuario.id && p.estado === 'inactivo'))
  await admin('PATCH', `usuarios/${usuario.id}/estado`, { estado: 'activo' })
  assert.equal(await entrar(), 200)
})

test('RF-52: desactivar y reactivar a un cliente, nunca a un administrador', async () => {
  const cliente = await registrar()
  const cambiar = async (id, estado) => (await admin('PATCH', `usuarios/${id}/estado`, { estado })).estado
  const entrar = async () => (await pedir('GET', '/api/perfil', { token: cliente.token })).estado
  assert.equal(await cambiar(cliente.usuario.id, 'inactivo'), 200)
  assert.equal(await entrar(), 401)
  assert.equal(await cambiar(cliente.usuario.id, 'activo'), 200)
  assert.equal(await entrar(), 200)
  // No es personal: no se edita por esa ruta
  assert.equal((await admin('PUT', `personal/${cliente.usuario.id}`, { nombre: 'X', correo: 'x@sirm.test' })).estado, 404)

  const otro = await registrarConRol('administrador')
  assert.equal(await cambiar(otro.usuario.id, 'inactivo'), 404)
  assert.equal(await cambiar(cliente.usuario.id, 'borrado'), 400)

  // Una cuenta que el cliente eliminó no se reactiva
  await pedir('DELETE', '/api/perfil', { token: cliente.token })
  assert.equal(await cambiar(cliente.usuario.id, 'activo'), 404)
})

const archivoCorreo = (id) => path.join(process.env.CARPETA_CORREOS, `correo-contrasena-${id}.html`)

test('RF-59: restablecer la contraseña de un cliente o del personal, nunca la de un administrador', async () => {
  const ingresar = (correo, contrasena) => pedir('POST', '/api/auth/ingresar', { cuerpo: { correo, contrasena } })
  const restablecer = (id, sesion = token) => pedir('PATCH', `/api/admin/usuarios/${id}/contrasena`, { token: sesion })
  const cliente = await registrar()
  const personal = await registrarConRol('personal')

  // Solo el administrador
  assert.equal((await restablecer(cliente.usuario.id, cliente.token)).estado, 403)
  assert.equal((await restablecer(cliente.usuario.id, personal.token)).estado, 403)

  const temporales = []
  for (const cuenta of [cliente, personal]) {
    const { estado, contrasena, usuario, correo_enviado: enviado } = await restablecer(cuenta.usuario.id)
    assert.deepEqual([estado, enviado], [200, true])
    temporales.push(contrasena)
    assert.equal(usuario.id, cuenta.usuario.id)
    assert.equal((await ingresar(cuenta.usuario.correo, CONTRASENA)).estado, 401)
    assert.equal((await ingresar(cuenta.usuario.correo, contrasena)).estado, 200)
  }
  // A cada una le llega la suya por correo, y no queda escrita en la base
  for (const [i, { usuario }] of [cliente, personal].entries()) {
    const html = await readFile(archivoCorreo(usuario.id), 'utf8')
    for (const texto of [usuario.correo, temporales[i]]) assert.ok(html.includes(texto))
    assert.equal(html.includes('Mi perfil'), usuario.id === cliente.usuario.id) // el personal no tiene perfil
    const guardadas = await base.query('SELECT 1 FROM notificaciones WHERE contenido LIKE $1', [`%${temporales[i]}%`])
    assert.equal(guardadas.rowCount, 0)
  }
  // Cada persona recibe una distinta
  assert.notEqual(temporales[0], temporales[1])
  // Se guarda con hash, no en texto
  const { rows } = await base.query('SELECT contrasena_hash FROM usuarios WHERE id = $1', [cliente.usuario.id])
  assert.match(rows[0].contrasena_hash, /^\$2[aby]\$/)

  const otro = await registrarConRol('administrador')
  assert.equal((await restablecer(otro.usuario.id)).estado, 404)
  assert.equal((await restablecer(999999)).estado, 404)
  assert.equal((await restablecer('abc')).estado, 400)

  // Una cuenta eliminada no vuelve a tener contraseña
  const eliminado = await registrar()
  await pedir('DELETE', '/api/perfil', { token: eliminado.token })
  assert.equal((await restablecer(eliminado.usuario.id)).estado, 404)
})

test('RF-59: si el correo no se puede escribir, la contraseña cambia igual y la API lo avisa', async () => {
  const { usuario } = await registrar()
  await mkdir(archivoCorreo(usuario.id)) // una carpeta con ese nombre impide escribir el archivo
  const respuesta = await pedir('PATCH', `/api/admin/usuarios/${usuario.id}/contrasena`, { token })
  assert.deepEqual([respuesta.estado, respuesta.correo_enviado], [200, false])
  const ingreso = await pedir('POST', '/api/auth/ingresar', {
    cuerpo: { correo: usuario.correo, contrasena: respuesta.contrasena }
  })
  assert.equal(ingreso.estado, 200)
})
