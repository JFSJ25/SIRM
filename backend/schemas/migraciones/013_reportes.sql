-- 013: reportes del administrador (RF-53 a RF-55)
SET client_encoding = 'UTF8';

DROP FUNCTION IF EXISTS fn_reporte_reservas(integer);

-- >>> schema.sql
-- RF-53: reservas por día o por semana (la semana se identifica por su lunes)
CREATE OR REPLACE FUNCTION fn_reporte_reservas(p_desde date, p_hasta date, p_agrupar text DEFAULT 'dia')
RETURNS TABLE (periodo text, total integer, personas integer, completadas integer, no_asistio integer, canceladas integer)
LANGUAGE sql STABLE AS $$
    SELECT to_char(date_trunc(CASE WHEN p_agrupar = 'semana' THEN 'week' ELSE 'day' END, fecha::timestamp), 'YYYY-MM-DD'),
           count(*)::integer,
           sum(numero_personas)::integer,
           (count(*) FILTER (WHERE estado = 'completada'))::integer,
           (count(*) FILTER (WHERE estado = 'no_asistio'))::integer,
           (count(*) FILTER (WHERE estado = 'cancelada'))::integer
    FROM reservas
    WHERE fecha BETWEEN p_desde AND p_hasta
    GROUP BY 1
    ORDER BY 1;
$$;

-- RF-54: por cada hora, porcentaje = mesas ocupadas / (mesas activas x días que se atendió).
-- La hora pico es la de mayor porcentaje.
CREATE OR REPLACE FUNCTION fn_reporte_ocupacion(p_desde date, p_hasta date)
RETURNS TABLE (franja text, mesas_ocupadas integer, porcentaje_ocupacion numeric)
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_mesas integer;
    v_dias  integer;
BEGIN
    SELECT count(*) INTO v_mesas FROM mesas WHERE activa;

    SELECT count(*) INTO v_dias
    FROM generate_series(p_desde::timestamp, p_hasta::timestamp, interval '1 day') dia
    JOIN horarios_atencion h ON h.dia_semana = extract(dow FROM dia) AND h.hora_apertura IS NOT NULL
    WHERE dia::date NOT IN (SELECT fecha FROM fechas_cerradas);

    RETURN QUERY
    SELECT to_char(make_time(x.hora, 0, 0), 'HH24:MI'),
           count(DISTINCT (r.fecha, r.mesa_id))::integer,
           coalesce(round(100.0 * count(DISTINCT (r.fecha, r.mesa_id)) / nullif(v_mesas * v_dias, 0), 1), 0)
    FROM generate_series(
        (SELECT extract(hour FROM min(hora_apertura))::integer FROM horarios_atencion),
        (SELECT extract(hour FROM max(hora_cierre))::integer - 1 FROM horarios_atencion)) x(hora)
    LEFT JOIN reservas r
        ON r.fecha BETWEEN p_desde AND p_hasta
       AND r.estado IN ('pendiente', 'confirmada', 'completada')
       AND r.hora_inicio < make_time(x.hora, 59, 59)
       AND r.hora_fin > make_time(x.hora, 0, 0)
    GROUP BY x.hora
    ORDER BY x.hora;
END;
$$;

-- RF-55: cancelaciones e inasistencias por día
CREATE OR REPLACE FUNCTION fn_reporte_cancelaciones(p_desde date, p_hasta date)
RETURNS TABLE (fecha text, total integer, canceladas integer, no_asistio integer)
LANGUAGE sql STABLE AS $$
    SELECT to_char(r.fecha, 'YYYY-MM-DD'),
           count(*)::integer,
           (count(*) FILTER (WHERE r.estado = 'cancelada'))::integer,
           (count(*) FILTER (WHERE r.estado = 'no_asistio'))::integer
    FROM reservas r
    WHERE r.fecha BETWEEN p_desde AND p_hasta
    GROUP BY r.fecha
    ORDER BY r.fecha;
$$;
