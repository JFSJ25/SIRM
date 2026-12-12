// schema.sql en una base vacía, datos de prueba, reloj real, consultas, reportes y recordatorios.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { crearBase, enTransaccion, leerSql } from './apoyo.js'

let base
before(async () => { base = await crearBase({ relojFijo: false }) })
after(() => base.cerrar())

const filas = async (consulta, parametros) => (await base.pool.query(consulta, parametros)).rows

test('schema.sql crea la base con los datos de la sección 3 del alcance', async () => {
  const mesas = await filas('SELECT capacidad, count(*)::int AS total FROM mesas GROUP BY 1 ORDER BY 1')
  assert.deepEqual(mesas.map((m) => [m.capacidad, m.total]), [[2, 6], [4, 8], [6, 3], [10, 1]])
  assert.equal((await filas('SELECT clave FROM configuracion')).length, 14)
  // El siguiente id no choca con los datos base
  await enTransaccion(() => base.pool, (bd) =>
    bd.query('INSERT INTO mesas (numero, capacidad, zona_id) VALUES (19, 4, 1)'))()
})

test('BD-05: el reloj usa la zona configurada, sin importar la del servidor', async () => {
  const [fila] = await filas(`SELECT fn_ahora_local() = now() AT TIME ZONE 'America/Guayaquil' AS guayaquil`)
  assert.ok(fila.guayaquil)
  await enTransaccion(() => base.pool, async (bd) => {
    await bd.query(`UPDATE configuracion SET valor = '"Asia/Tokyo"' WHERE clave = 'zona_horaria'`)
    const { rows } = await bd.query(`SELECT fn_ahora_local() = now() AT TIME ZONE 'Asia/Tokyo' AS tokio`)
    assert.ok(rows[0].tokio)
  })()
})

test('BD-02: mesa_id se verifica aunque no haya zona preferida', async () => {
  await assert.rejects(base.pool.query(
    `INSERT INTO reservas (codigo, nombre_contacto, telefono_contacto, mesa_id, fecha, hora_inicio, hora_fin,
                           numero_personas, estado, origen)
     VALUES ('X', 'P', '099', 999, '2027-03-25', '18:00', '19:30', 2, 'confirmada', 'telefono')`), { code: '23503' })
})

test('datos_prueba.sql carga usuarios y unas 100 reservas válidas', async () => {
  await base.duenio.query(await leerSql('datos_prueba.sql'))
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

  const propias = await filas("SELECT * FROM fn_reservas_usuario((SELECT id FROM usuarios WHERE correo = 'cliente01@sirm.test'))")
  assert.ok(propias.some((r) => r.proxima) && propias.some((r) => !r.proxima))

  const [{ mesa_id: mesa }] = activas
  assert.ok((await filas('SELECT * FROM fn_reservas_futuras_mesa($1)', [mesa])).length > 0)
  assert.equal((await filas('SELECT * FROM v_resumen_diario')).length, 1)
  assert.ok((await filas('SELECT * FROM v_auditoria_detalle LIMIT 5')).every((a) => a.actor && a.referencia.startsWith('RES-')))
})

test('Reportes: los totales coinciden con las reservas', async () => {
  const rango = ['2000-01-01', '2000-01-01']
  const [{ desde, hasta }] = await filas(`SELECT (fn_ahora_local()::date - 28)::text AS desde, (fn_ahora_local()::date - 1)::text AS hasta`)
  const [{ total, canceladas }] = await filas(
    `SELECT count(*)::int AS total, (count(*) FILTER (WHERE estado = 'cancelada'))::int AS canceladas
     FROM reservas WHERE fecha BETWEEN $1 AND $2`, [desde, hasta])
  const sumar = (lista, campo) => lista.reduce((suma, fila) => suma + fila[campo], 0)

  const porDia = await filas("SELECT * FROM fn_reporte_reservas($1, $2, 'dia')", [desde, hasta])
  const porSemana = await filas("SELECT * FROM fn_reporte_reservas($1, $2, 'semana')", [desde, hasta])
  assert.equal(porDia.length, 28)
  assert.ok(porSemana.length <= 5)
  assert.equal(sumar(porDia, 'total'), total)
  assert.equal(sumar(porSemana, 'total'), total)
  assert.equal(sumar(await filas('SELECT * FROM fn_reporte_cancelaciones($1, $2)', [desde, hasta]), 'canceladas'), canceladas)

  const ocupacion = await filas('SELECT * FROM fn_reporte_ocupacion($1, $2)', [desde, hasta])
  assert.deepEqual([ocupacion[0].franja, ocupacion.at(-1).franja], ['12:00', '21:30'])
  assert.ok(ocupacion.some((f) => f.hora_pico) && ocupacion.every((f) => Number(f.porcentaje_ocupacion) <= 100))

  assert.equal((await filas('SELECT * FROM fn_reporte_reservas($1, $2)', rango))[0].total, 0)
  await assert.rejects(filas("SELECT * FROM fn_reporte_reservas('2027-01-02', '2027-01-01')"), { code: 'P0001' })
  await assert.rejects(filas("SELECT * FROM fn_reporte_reservas('2027-01-01', '2027-01-02', 'mes')"), { code: 'P0001' })
})

test('RF-29: el recordatorio se encola una sola vez', enTransaccion(() => base.pool, async (bd) => {
  const encolar = async () => (await bd.query('SELECT fn_encolar_recordatorios() AS total')).rows[0].total
  // Todas creadas hace más de un mes; con un plazo de 5 días hay varias por recordar
  await bd.query("UPDATE reservas SET creada_en = now() - interval '40 days'")
  const { rows: [{ esperados }] } = await bd.query(`
    SELECT count(*)::int AS esperados FROM reservas
    WHERE usuario_id IS NOT NULL AND estado IN ('pendiente', 'confirmada')
      AND fecha + hora_inicio > fn_ahora_local() AND fecha + hora_inicio <= fn_ahora_local() + interval '5 days'`)
  assert.ok(esperados > 0)
  await bd.query("UPDATE configuracion SET valor = '120' WHERE clave = 'recordatorio_horas_antes'")
  assert.equal(await encolar(), esperados)
  assert.equal(await encolar(), 0)
}))
