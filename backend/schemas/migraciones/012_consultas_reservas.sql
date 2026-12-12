-- 012: listados, alertas y advertencias (RF-18, RF-31, RF-38, RF-39, RF-45)
SET client_encoding = 'UTF8';

DROP FUNCTION IF EXISTS fn_listar_reservas(date, text, text, text, boolean);
DROP FUNCTION IF EXISTS fn_reservas_usuario(bigint);

-- >>> schema.sql
-- Filtros opcionales. p_estado admite 'activas' y 'todas'; p_zona es el nombre de la zona o 'todas'.
CREATE OR REPLACE FUNCTION fn_listar_reservas(
    p_fecha date DEFAULT NULL, p_estado text DEFAULT NULL, p_zona text DEFAULT NULL, p_busqueda text DEFAULT NULL
) RETURNS TABLE (
    id text, codigo text, usuario_id bigint, nombre_contacto text, telefono_contacto text,
    fecha text, hora text, hora_fin text, personas integer, mesa_id bigint, mesa integer, zona text,
    zona_preferida_id bigint, estado text, origen text, observaciones text
)
LANGUAGE sql STABLE AS $$
    SELECT d.id, d.codigo, d.usuario_id, d.nombre_contacto, d.telefono_contacto,
           to_char(d.fecha, 'YYYY-MM-DD'), to_char(d.hora_inicio, 'HH24:MI'), to_char(d.hora_fin, 'HH24:MI'),
           d.personas, d.mesa_id, d.mesa, d.zona, d.zona_preferida_id, d.estado, d.origen, d.observaciones
    FROM v_reservas_detalle d
    WHERE (p_fecha IS NULL OR d.fecha = p_fecha)
      AND (p_estado IS NULL OR p_estado = 'todas' OR d.estado = p_estado
           OR (p_estado = 'activas' AND d.estado IN ('pendiente', 'confirmada')))
      AND (p_zona IS NULL OR p_zona = 'todas' OR d.zona = p_zona)
      AND (p_busqueda IS NULL
           OR position(lower(btrim(p_busqueda))
                       IN lower(concat_ws(' ', d.nombre_contacto, d.telefono_contacto, d.codigo))) > 0)
    ORDER BY d.fecha, d.hora_inicio, d.mesa;
$$;

-- "proxima" separa las próximas del historial: activa y sin terminar
CREATE OR REPLACE FUNCTION fn_reservas_usuario(p_usuario_id bigint) RETURNS TABLE (
    codigo text, fecha text, hora text, hora_fin text, personas integer, estado text,
    observaciones text, mesa integer, zona text, zona_preferida_id bigint, proxima boolean
)
LANGUAGE sql STABLE AS $$
    SELECT d.codigo, to_char(d.fecha, 'YYYY-MM-DD'), to_char(d.hora_inicio, 'HH24:MI'), to_char(d.hora_fin, 'HH24:MI'),
           d.personas, d.estado, d.observaciones, d.mesa, d.zona, d.zona_preferida_id,
           d.estado IN ('pendiente', 'confirmada') AND d.fecha + d.hora_fin > fn_ahora_local()
    FROM v_reservas_detalle d
    WHERE d.usuario_id = p_usuario_id
    ORDER BY d.fecha DESC, d.hora_inicio DESC;
$$;

-- RN-14: solo alerta; desactivar al cliente es decisión manual
CREATE OR REPLACE FUNCTION fn_alertas_inasistencia() RETURNS TABLE (
    usuario_id bigint, nombre text, telefono text, estado text, inasistencias integer, ultima_inasistencia text
)
LANGUAGE sql STABLE AS $$
    SELECT u.id, u.nombre::text, u.telefono::text, u.estado::text, count(*)::integer, to_char(max(r.fecha), 'YYYY-MM-DD')
    FROM reservas r
    JOIN usuarios u ON u.id = r.usuario_id
    WHERE r.estado = 'no_asistio'
      AND r.fecha >= fn_ahora_local()::date - fn_config('alerta_inasistencias_periodo_dias')::integer
    GROUP BY u.id
    HAVING count(*) >= fn_config('alerta_inasistencias_cantidad')::integer
    ORDER BY count(*) DESC, u.nombre;
$$;

-- RF-45: reservas activas que todavía no empiezan. Para un bloqueo se puede acotar el rango de fechas;
-- p_mesa_id NULL = todo el restaurante.
CREATE OR REPLACE FUNCTION fn_reservas_futuras_mesa(
    p_mesa_id bigint, p_desde date DEFAULT NULL, p_hasta date DEFAULT NULL
) RETURNS TABLE (
    codigo text, nombre_contacto text, telefono_contacto text, fecha text, hora text, personas integer, mesa integer, estado text
)
LANGUAGE sql STABLE AS $$
    SELECT d.codigo, d.nombre_contacto, d.telefono_contacto,
           to_char(d.fecha, 'YYYY-MM-DD'), to_char(d.hora_inicio, 'HH24:MI'), d.personas, d.mesa, d.estado
    FROM v_reservas_detalle d
    WHERE (p_mesa_id IS NULL OR d.mesa_id = p_mesa_id)
      AND d.estado IN ('pendiente', 'confirmada')
      AND d.fecha + d.hora_inicio > fn_ahora_local()
      AND (p_desde IS NULL OR d.fecha >= p_desde)
      AND (p_hasta IS NULL OR d.fecha <= p_hasta)
    ORDER BY d.fecha, d.hora_inicio, d.mesa;
$$;
