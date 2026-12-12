-- 017: cuadrícula de mesas (RF-41) y correcciones del reporte de ocupación (RF-54)
SET client_encoding = 'UTF8';

-- RF-41: una fila por mesa y franja, desde la apertura hasta el cierre. Sin filas = no se atiende ese día.
-- La franja está libre si no tiene código de reserva ni está bloqueada.
CREATE OR REPLACE FUNCTION fn_cuadricula_mesas(p_fecha date) RETURNS TABLE (
    mesa integer, capacidad integer, zona text, hora text, bloqueada boolean,
    codigo text, nombre_contacto text, personas integer, estado text
)
LANGUAGE sql STABLE AS $$
    SELECT m.numero::integer, m.capacidad::integer, z.nombre::text, to_char(f.inicio, 'HH24:MI'),
           EXISTS (SELECT 1 FROM fechas_cerradas c WHERE c.fecha = p_fecha)
           OR EXISTS (
               SELECT 1 FROM bloqueos b
               WHERE (b.mesa_id IS NULL OR b.mesa_id = m.id)
                 AND p_fecha BETWEEN b.fecha_inicio AND b.fecha_fin
                 AND (b.hora_inicio IS NULL
                      OR (p_fecha + b.hora_inicio < f.inicio + p.intervalo AND p_fecha + b.hora_fin > f.inicio))),
           r.codigo, r.nombre_contacto, r.personas, r.estado
    FROM horarios_atencion h
    CROSS JOIN (SELECT make_interval(mins => fn_config('intervalo_horarios_minutos')::integer) AS intervalo) p
    CROSS JOIN LATERAL generate_series(
        p_fecha + h.hora_apertura, p_fecha + h.hora_cierre - interval '1 minute', p.intervalo) f(inicio)
    CROSS JOIN mesas m
    JOIN zonas z ON z.id = m.zona_id
    LEFT JOIN LATERAL (
        SELECT d.codigo, d.nombre_contacto, d.personas, d.estado
        FROM v_reservas_detalle d
        WHERE d.mesa_id = m.id
          AND d.fecha = p_fecha
          AND d.estado IN ('pendiente', 'confirmada', 'completada')
          AND p_fecha + d.hora_inicio < f.inicio + p.intervalo
          AND p_fecha + d.hora_fin > f.inicio
        ORDER BY d.hora_inicio
        LIMIT 1) r ON true
    WHERE h.dia_semana = extract(dow FROM p_fecha)
      AND m.activa
    ORDER BY m.numero, f.inicio;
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
    SELECT to_char(make_time(o.hora, 0, 0), 'HH24:MI'), o.ocupadas,
           coalesce(round(100.0 * o.ocupadas / nullif(v_mesas * v_dias, 0), 1), 0)
    FROM (
        -- Sin el FILTER, una franja sin reservas contaría como una mesa ocupada
        SELECT x.hora, (count(DISTINCT (r.fecha, r.mesa_id)) FILTER (WHERE r.id IS NOT NULL))::integer AS ocupadas
        FROM generate_series(
            (SELECT extract(hour FROM min(hora_apertura))::integer FROM horarios_atencion),
            -- Si se cierra a las 22:30, la última franja es la de las 22:00
            (SELECT extract(hour FROM max(hora_cierre) - interval '1 minute')::integer FROM horarios_atencion)) x(hora)
        LEFT JOIN reservas r
            ON r.fecha BETWEEN p_desde AND p_hasta
           AND r.estado IN ('pendiente', 'confirmada', 'completada')
           AND r.hora_inicio < make_time(x.hora, 59, 59)
           AND r.hora_fin > make_time(x.hora, 0, 0)
        GROUP BY x.hora
    ) o
    ORDER BY o.hora;
END;
$$;
