-- 013: reportes del administrador (RF-53 a RF-55)
SET client_encoding = 'UTF8';

DROP FUNCTION IF EXISTS fn_reporte_reservas(integer);

-- >>> schema.sql
CREATE OR REPLACE FUNCTION fn_validar_rango_reporte(p_desde date, p_hasta date) RETURNS void
LANGUAGE plpgsql IMMUTABLE AS $$
BEGIN
    IF p_desde IS NULL OR p_hasta IS NULL OR p_desde > p_hasta THEN
        RAISE EXCEPTION 'Indica un rango de fechas válido.' USING DETAIL = 'RF-53';
    END IF;
END;
$$;

-- RF-53: una fila por día o por semana (lunes), también si no hubo reservas
CREATE OR REPLACE FUNCTION fn_reporte_reservas(p_desde date, p_hasta date, p_agrupar text DEFAULT 'dia')
RETURNS TABLE (periodo text, total integer, personas integer, pendientes integer, confirmadas integer,
               completadas integer, no_asistio integer, canceladas integer)
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_unidad text := CASE p_agrupar WHEN 'dia' THEN 'day' WHEN 'semana' THEN 'week' END;
BEGIN
    PERFORM fn_validar_rango_reporte(p_desde, p_hasta);
    IF v_unidad IS NULL THEN
        RAISE EXCEPTION 'El reporte se agrupa por día o por semana.' USING DETAIL = 'RF-53';
    END IF;

    RETURN QUERY
    SELECT to_char(date_trunc(v_unidad, g.dia), 'YYYY-MM-DD'),
           count(r.id)::integer,
           coalesce(sum(r.numero_personas) FILTER (WHERE r.estado <> 'cancelada'), 0)::integer,
           (count(*) FILTER (WHERE r.estado = 'pendiente'))::integer,
           (count(*) FILTER (WHERE r.estado = 'confirmada'))::integer,
           (count(*) FILTER (WHERE r.estado = 'completada'))::integer,
           (count(*) FILTER (WHERE r.estado = 'no_asistio'))::integer,
           (count(*) FILTER (WHERE r.estado = 'cancelada'))::integer
    FROM generate_series(p_desde::timestamp, p_hasta::timestamp, interval '1 day') g(dia)
    LEFT JOIN reservas r ON r.fecha = g.dia::date
    GROUP BY 1
    ORDER BY 1;
END;
$$;

-- RF-54: por franja, porcentaje = mesas ocupadas / (mesas activas x días abiertos en esa franja).
-- No cuentan las canceladas ni las inasistencias.
CREATE OR REPLACE FUNCTION fn_reporte_ocupacion(p_desde date, p_hasta date)
RETURNS TABLE (franja text, reservas integer, mesas_ocupadas integer, porcentaje_ocupacion numeric, hora_pico boolean)
LANGUAGE plpgsql STABLE AS $$
BEGIN
    PERFORM fn_validar_rango_reporte(p_desde, p_hasta);

    RETURN QUERY
    WITH parametros AS (
        SELECT fn_config('intervalo_horarios_minutos')::integer AS intervalo,
               (SELECT count(*) FROM mesas WHERE activa) AS mesas
    ),
    franjas AS (
        SELECT g.dia::date AS dia, (time '00:00' + make_interval(mins => m))::time AS inicio,
               g.dia + make_interval(mins => m) AS desde,
               g.dia + make_interval(mins => m + p.intervalo) AS hasta
        FROM parametros p
        CROSS JOIN generate_series(p_desde::timestamp, p_hasta::timestamp, interval '1 day') g(dia)
        JOIN horarios_atencion h ON h.dia_semana = extract(dow FROM g.dia) AND h.hora_apertura IS NOT NULL
        CROSS JOIN LATERAL generate_series(0, 1439, p.intervalo) m
        WHERE g.dia + make_interval(mins => m) >= g.dia + h.hora_apertura
          AND g.dia + make_interval(mins => m) < g.dia + h.hora_cierre
          AND NOT EXISTS (SELECT 1 FROM fechas_cerradas f WHERE f.fecha = g.dia::date)
    ),
    por_franja AS (
        SELECT f.inicio,
               (count(r.id) FILTER (WHERE r.fecha + r.hora_inicio >= f.desde))::integer AS empiezan,
               count(r.id)::integer AS ocupadas,
               round(100.0 * count(r.id) / nullif(min(p.mesas) * count(DISTINCT f.dia), 0), 1) AS porcentaje
        FROM franjas f
        CROSS JOIN parametros p
        LEFT JOIN reservas r ON r.fecha = f.dia
            AND r.estado IN ('pendiente', 'confirmada', 'completada')
            AND r.fecha + r.hora_inicio < f.hasta
            AND r.fecha + r.hora_fin > f.desde
        GROUP BY f.inicio
    )
    SELECT to_char(x.inicio, 'HH24:MI'), x.empiezan, x.ocupadas, coalesce(x.porcentaje, 0),
           x.ocupadas > 0 AND x.porcentaje = max(x.porcentaje) OVER ()
    FROM por_franja x
    ORDER BY x.inicio;
END;
$$;

-- RF-55: una fila por día que tuvo reservas
CREATE OR REPLACE FUNCTION fn_reporte_cancelaciones(p_desde date, p_hasta date)
RETURNS TABLE (fecha text, total integer, canceladas integer, no_asistio integer,
               porcentaje_canceladas numeric, porcentaje_no_asistio numeric)
LANGUAGE plpgsql STABLE AS $$
BEGIN
    PERFORM fn_validar_rango_reporte(p_desde, p_hasta);

    RETURN QUERY
    SELECT to_char(x.dia, 'YYYY-MM-DD'), x.total, x.canceladas, x.inasistencias,
           round(100.0 * x.canceladas / x.total, 1), round(100.0 * x.inasistencias / x.total, 1)
    FROM (
        SELECT r.fecha AS dia, count(*)::integer AS total,
               (count(*) FILTER (WHERE r.estado = 'cancelada'))::integer AS canceladas,
               (count(*) FILTER (WHERE r.estado = 'no_asistio'))::integer AS inasistencias
        FROM reservas r
        WHERE r.fecha BETWEEN p_desde AND p_hasta
        GROUP BY r.fecha
    ) x
    ORDER BY x.dia;
END;
$$;
