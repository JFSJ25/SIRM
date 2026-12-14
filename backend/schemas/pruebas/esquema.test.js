// schema.sql en una base vacía, datos de prueba, reloj real, consultas, reportes y recordatorios.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { crearBase, enTransaccion, leerSql } from './apoyo.js'

let base
before(async () => { base = await crearBase({ relojFijo: false }) })
after(() => base.end())

const filas = async (consulta, parametros) => (await base.query(consulta, parametros)).rows

test('schema.sql crea la base con los datos de la sección 3 del alcance', async () => {
  const mesas = await filas('SELECT capacidad, count(*)::int AS total FROM mesas GROUP BY 1 ORDER BY 1')
  assert.deepEqual(mesas.map((m) => [m.capacidad, m.total]), [[2, 6], [4, 8], [6, 3], [10, 1]])
  assert.equal((await filas('SELECT clave FROM configuracion')).length, 16)
  // El siguiente id no choca con los datos base
  await enTransaccion(() => base, (bd) =>
    bd.query('INSERT INTO mesas (numero, capacidad, zona_id) VALUES (19, 4, 1)'))()
})

test('BD-05: el reloj usa la zona configurada, sin importar la del servidor', async () => {
  const [fila] = await filas(`SELECT fn_ahora_local() = now() AT TIME ZONE 'America/Guayaquil' AS guayaquil`)
  assert.ok(fila.guayaquil)
  await enTransaccion(() => base, async (bd) => {
    await bd.query(`UPDATE configuracion SET valor = '"Asia/Tokyo"' WHERE clave = 'zona_horaria'`)
    const { rows } = await bd.query(`SELECT fn_ahora_local() = now() AT TIME ZONE 'Asia/Tokyo' AS tokio`)
    assert.ok(rows[0].tokio)
  })()
})

test('BD-02: mesa_id se verifica aunque no haya zona preferida', async () => {
  await assert.rejects(base.query(
    `INSERT INTO reservas (codigo, nombre_contacto, telefono_contacto, mesa_id, fecha, hora_inicio, hora_fin,
                           numero_personas, estado, origen)
     VALUES ('X', 'P', '099', 999, '2027-03-25', '18:00', '19:30', 2, 'confirmada', 'telefono')`), { code: '23503' })
})

test('datos_prueba.sql carga usuarios y unas 100 reservas válidas', async () => {
  await base.query(await leerSql('datos_prueba.sql'))
  const roles = await filas('SELECT rol, count(*)::int AS total FROM usuarios GROUP BY 1 ORDER BY 1')
  assert.deepEqual(roles.map((r) => [r.rol, r.total]), [['administrador', 1], ['cliente', 15], ['personal', 2]])

  const [{ total, estados }] = await filas(
    'SELECT count(*)::int AS total, count(DISTINCT estado)::int AS estados FROM reservas')
  assert.ok(total >= 85 && total <= 110, `hay ${total} reservas`)
  assert.equal(estados, 5)
  const [{ malas }] = await filas(
    'SELECT count(*)::int AS malas FROM reservas r JOIN mesas m ON m.id = r.mesa_id WHERE m.capacidad < r.numero_personas')
  assert.equal(malas, 0)
})

test('BD-03: actualizada_en cambia sola', async () => {
  const [{ cambio }] = await filas(`
    WITH u AS (UPDATE reservas SET observaciones = 'x' WHERE id = (SELECT min(id) FROM reservas) RETURNING actualizada_en)
    SELECT actualizada_en = now() AS cambio FROM u`)
  assert.ok(cambio)
})

test('Base de CP-20: alerta con 3 inasistencias y el cliente sigue activo', async () => {
  const alertas = await filas('SELECT * FROM fn_alertas_inasistencia()')
  const alerta = alertas.find((a) => a.nombre === 'Olga Suárez')
  assert.equal(alerta.inasistencias, 3)
  assert.equal(alerta.estado, 'activo')
})

test('Listados, resumen y auditoría', async () => {
  const [{ total }] = await filas('SELECT count(*)::int AS total FROM reservas')
  assert.equal((await filas('SELECT * FROM fn_listar_reservas()')).length, total)
  const activas = await filas("SELECT * FROM fn_listar_reservas(NULL, 'activas', 'Terraza', NULL)")
  assert.ok(activas.length > 0 && activas.every((r) => r.zona === 'Terraza' && ['pendiente', 'confirmada'].includes(r.estado)))
  const deAna = await filas("SELECT * FROM fn_listar_reservas(p_busqueda => 'ana pér')")
  assert.ok(deAna.length > 0 && deAna.every((r) => r.nombre_contacto === 'Ana Pérez'))

  // Un cliente con una reserva próxima (cuál depende del día: los lunes no se crean reservas)
  const propias = await filas(`SELECT * FROM fn_reservas_usuario(
    (SELECT usuario_id FROM reservas WHERE origen = 'cliente' AND fecha > fn_ahora_local()::date ORDER BY fecha LIMIT 1))`)
  assert.ok(propias.some((r) => r.proxima) && propias.some((r) => !r.proxima))

  const [{ mesa_id: mesa }] = activas
  assert.ok((await filas('SELECT * FROM fn_reservas_futuras_mesa($1)', [mesa])).length > 0)
  assert.equal((await filas('SELECT * FROM v_resumen_diario')).length, 1)
  assert.ok((await filas('SELECT * FROM v_auditoria_detalle LIMIT 5')).every((a) => a.actor && a.referencia.startsWith('RES-')))
})

test('Reportes: los totales coinciden con las reservas', async () => {
  const [{ desde, hasta, total }] = await filas(
    'SELECT min(fecha)::text AS desde, max(fecha)::text AS hasta, count(*)::int AS total FROM reservas')
  const sumar = (lista) => lista.reduce((suma, fila) => suma + fila.total, 0)

  assert.equal(sumar(await filas("SELECT * FROM fn_reporte_reservas($1, $2, 'dia')", [desde, hasta])), total)
  assert.equal(sumar(await filas("SELECT * FROM fn_reporte_reservas($1, $2, 'semana')", [desde, hasta])), total)
  assert.equal(sumar(await filas('SELECT * FROM fn_reporte_cancelaciones($1, $2)', [desde, hasta])), total)

  const ocupacion = await filas('SELECT * FROM fn_reporte_ocupacion($1, $2)', [desde, hasta])
  assert.deepEqual([ocupacion[0].franja, ocupacion.at(-1).franja], ['12:00', '21:00'])
  assert.ok(ocupacion.some((f) => f.mesas_ocupadas > 0) && ocupacion.every((f) => Number(f.porcentaje_ocupacion) <= 100))
})

test('RF-29: el recordatorio se encola una sola vez', enTransaccion(() => base, async (bd) => {
  const encolar = async () => (await bd.query('SELECT fn_encolar_recordatorios() AS total')).rows[0].total
  // Con un plazo de 5 días hay varias reservas por recordar
  await bd.query("UPDATE configuracion SET valor = '120' WHERE clave = 'recordatorio_horas_antes'")
  assert.ok(await encolar() > 0)
  assert.equal(await encolar(), 0)
}))

test('RF-29: si la reserva cambia de hora se encola un recordatorio nuevo', enTransaccion(() => base, async (bd) => {
  await bd.query("UPDATE configuracion SET valor = '120' WHERE clave = 'recordatorio_horas_antes'")
  await bd.query('SELECT fn_encolar_recordatorios()')
  const { rows: [{ id }] } = await bd.query("SELECT reserva_id AS id FROM notificaciones WHERE asunto LIKE 'Recordatorio%' LIMIT 1")

  // Un minuto después, para no chocar con otra reserva de la misma mesa
  await bd.query("UPDATE reservas SET hora_inicio = hora_inicio + interval '1 minute' WHERE id = $1", [id])
  const { rows: [{ total }] } = await bd.query('SELECT fn_encolar_recordatorios() AS total')
  assert.equal(total, 1)
  const { rows } = await bd.query(
    "SELECT DISTINCT contenido FROM notificaciones WHERE reserva_id = $1 AND asunto LIKE 'Recordatorio%'", [id])
  assert.equal(rows.length, 2)
}))

// RNF-32: con pocas filas PostgreSQL lee la tabla entera (es lo más rápido). Con un historial de tres años,
// las búsquedas del personal (fecha y estado) y de "Mis reservas" (cliente) usan sus índices.
test('RNF-32: las búsquedas por fecha y estado y por cliente usan sus índices', enTransaccion(() => base, async (bd) => {
  await bd.query(`
    INSERT INTO reservas (codigo, usuario_id, nombre_contacto, telefono_contacto, mesa_id, fecha,
                          hora_inicio, hora_fin, numero_personas, estado, origen)
    SELECT 'HIST-' || d::date || '-' || m.id,
           (SELECT id FROM usuarios WHERE rol = 'cliente' ORDER BY id OFFSET m.id % 15 LIMIT 1),
           'Historial', '0990000000', m.id, d::date, '13:00', '14:30', 2, 'completada', 'cliente'
    FROM generate_series('2024-01-01'::date, '2026-11-30'::date, '1 day') d CROSS JOIN mesas m`)
  await bd.query('ANALYZE reservas')

  const plan = async (consulta, parametros) =>
    (await bd.query(`EXPLAIN ${consulta}`, parametros)).rows.map((fila) => fila['QUERY PLAN']).join('\n')
  const { rows: [{ fecha, usuario }] } = await bd.query(
    "SELECT fecha::text, usuario_id AS usuario FROM reservas WHERE estado = 'confirmada' AND usuario_id IS NOT NULL LIMIT 1")

  assert.match(await plan("SELECT * FROM fn_listar_reservas($1::date, 'confirmada')", [fecha]), /reservas_fecha_estado_idx/)
  assert.match(await plan('SELECT * FROM fn_reservas_usuario($1::bigint)', [usuario]), /reservas_usuario_fecha_idx/)
}))
