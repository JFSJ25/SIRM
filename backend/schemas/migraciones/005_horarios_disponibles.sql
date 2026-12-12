-- 005: disponibilidad (RF-08 a RF-13; RN-02 a RN-07, RN-17)
SET client_encoding = 'UTF8';

DROP FUNCTION IF EXISTS fn_horarios_disponibles(date, smallint, bigint, integer, integer, integer, integer, integer);

-- >>> schema.sql
-- RN-07: la duración la define el sistema. El corte en 6 personas forma parte del
-- nombre de los dos parámetros (duracion_reserva_hasta_6 / mas_de_6).
CREATE OR REPLACE FUNCTION fn_duracion_reserva(p_personas integer) RETURNS interval
LANGUAGE sql STABLE AS $$
    SELECT make_interval(mins => fn_config(
        CASE WHEN p_personas > 6 THEN 'duracion_reserva_mas_de_6_minutos'
             ELSE 'duracion_reserva_hasta_6_minutos' END)::integer);
$$;

-- Motivo por el que NO se puede reservar en esa fecha y hora; sin filas = se puede.
-- La usan la consulta de horarios, la creación y la modificación, para que apliquen las mismas reglas.
-- Con p_hora NULL solo revisa el grupo y la fecha. No revisa mesas: eso es fn_mesas_libres.
CREATE OR REPLACE FUNCTION fn_motivo_no_reservable(
    p_fecha date, p_hora time, p_personas integer, p_validar_anticipacion boolean DEFAULT true
) RETURNS TABLE (codigo text, mensaje text)
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_ahora     timestamp := fn_ahora_local();
    v_maximo    integer := fn_config('maximo_personas_reserva')::integer;
    v_dias      integer := fn_config('anticipacion_maxima_dias')::integer;
    v_horas     numeric := fn_config('anticipacion_minima_horas')::numeric;
    v_intervalo integer := fn_config('intervalo_horarios_minutos')::integer;
    v_apertura  time;
    v_cierre    time;
BEGIN
    IF p_fecha IS NULL OR p_personas IS NULL OR p_personas < 1 THEN
        RETURN QUERY SELECT 'RN-10', 'Indica la fecha y al menos una persona.';
        RETURN;
    END IF;

    IF p_personas > v_maximo THEN
        RETURN QUERY SELECT 'RN-10', format(
            'El máximo es de %s personas por reserva. Para grupos más grandes, contacta al restaurante.', v_maximo);
        RETURN;
    END IF;

    IF p_validar_anticipacion AND p_fecha < v_ahora::date THEN
        RETURN QUERY SELECT 'RN-05', 'No se puede reservar en una fecha pasada.';
        RETURN;
    END IF;

    IF p_validar_anticipacion AND p_fecha > v_ahora::date + v_dias THEN
        RETURN QUERY SELECT 'RN-05', format('Solo se puede reservar con un máximo de %s días de anticipación.', v_dias);
        RETURN;
    END IF;

    SELECT h.hora_apertura, h.hora_cierre INTO v_apertura, v_cierre
    FROM horarios_atencion h
    WHERE h.dia_semana = extract(dow FROM p_fecha);

    IF v_apertura IS NULL THEN
        RETURN QUERY SELECT 'RN-17', format('El restaurante no atiende los %s.',
            (ARRAY['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'])
                [extract(dow FROM p_fecha)::integer + 1]);
        RETURN;
    END IF;

    IF EXISTS (SELECT 1 FROM fechas_cerradas f WHERE f.fecha = p_fecha)
       OR EXISTS (SELECT 1 FROM bloqueos b
                  WHERE b.mesa_id IS NULL AND b.hora_inicio IS NULL
                    AND p_fecha BETWEEN b.fecha_inicio AND b.fecha_fin) THEN
        RETURN QUERY SELECT 'RN-17', format('El restaurante no recibe reservas el %s.', to_char(p_fecha, 'DD/MM/YYYY'));
        RETURN;
    END IF;

    IF p_hora IS NULL THEN
        RETURN;
    END IF;

    IF p_hora < v_apertura
       OR NOT EXISTS (
           SELECT 1 FROM turnos_ingreso t
           WHERE t.activo
             AND p_personas BETWEEN t.personas_min AND t.personas_max
             AND p_hora BETWEEN t.hora_inicio AND t.ultimo_ingreso) THEN
        RETURN QUERY SELECT 'RN-03', format(
            'No se reciben reservas a las %s para %s. Consulta los horarios disponibles.',
            to_char(p_hora, 'HH24:MI'),
            CASE WHEN p_personas = 1 THEN '1 persona' ELSE p_personas || ' personas' END);
        RETURN;
    END IF;

    IF p_fecha + p_hora + fn_duracion_reserva(p_personas) > p_fecha + v_cierre THEN
        RETURN QUERY SELECT 'RN-04', format('La reserva terminaría después del cierre (%s).', to_char(v_cierre, 'HH24:MI'));
        RETURN;
    END IF;

    IF mod(extract(epoch FROM p_hora)::numeric, v_intervalo * 60) <> 0 THEN
        RETURN QUERY SELECT 'RN-06', format('Los horarios se ofrecen cada %s minutos.', v_intervalo);
        RETURN;
    END IF;

    IF p_validar_anticipacion AND p_fecha + p_hora < v_ahora + v_horas * interval '1 hour' THEN
        RETURN QUERY SELECT 'RN-05', format(
            'Las reservas se hacen con al menos %s horas de anticipación.', trim_scale(v_horas));
    END IF;
END;
$$;

-- RN-22: la zona es opcional, pero si viene debe existir y estar activa. Devuelve su nombre.
CREATE OR REPLACE FUNCTION fn_validar_zona(p_zona_id bigint) RETURNS text
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_nombre text;
BEGIN
    SELECT z.nombre INTO v_nombre FROM zonas z WHERE z.id = p_zona_id AND z.activa;
    IF p_zona_id IS NOT NULL AND v_nombre IS NULL THEN
        RAISE EXCEPTION 'La zona indicada no existe.' USING DETAIL = 'RN-22';
    END IF;
    RETURN v_nombre;
END;
$$;

-- Mesas activas, sin bloqueo y libres en el intervalo, de menor a mayor capacidad (RN-02, RN-17, RN-22).
-- Una reserva completada sigue ocupando su mesa hasta hora_fin: el cliente está sentado.
CREATE OR REPLACE FUNCTION fn_mesas_libres(
    p_fecha date, p_hora_inicio time, p_hora_fin time, p_personas integer,
    p_zona_id bigint DEFAULT NULL, p_excluir_reserva_id bigint DEFAULT NULL
) RETURNS TABLE (mesa_id bigint, numero smallint, capacidad smallint, zona_id bigint)
LANGUAGE sql STABLE AS $$
    SELECT m.id, m.numero, m.capacidad, m.zona_id
    FROM mesas m
    JOIN zonas z ON z.id = m.zona_id AND z.activa
    WHERE m.activa
      AND m.capacidad >= p_personas
      AND (p_zona_id IS NULL OR m.zona_id = p_zona_id)
      AND NOT EXISTS (
          SELECT 1 FROM reservas r
          WHERE r.mesa_id = m.id
            AND r.fecha = p_fecha
            AND r.estado IN ('pendiente', 'confirmada', 'completada')
            AND r.id IS DISTINCT FROM p_excluir_reserva_id
            AND r.hora_inicio < p_hora_fin
            AND r.hora_fin > p_hora_inicio)
      AND NOT EXISTS (
          SELECT 1 FROM bloqueos b
          WHERE (b.mesa_id IS NULL OR b.mesa_id = m.id)
            AND p_fecha BETWEEN b.fecha_inicio AND b.fecha_fin
            AND (b.hora_inicio IS NULL
                 OR (b.hora_inicio < p_hora_fin AND b.hora_fin > p_hora_inicio)))
    ORDER BY m.capacidad, m.numero;
$$;

-- Devuelve { horarios: [{hora}], zonas: [{id, nombre, horarios: ["12:00"]}], mensaje }.
-- "horarios" respeta la zona pedida; "zonas" muestra todas las que tienen lugar (RF-11).
CREATE OR REPLACE FUNCTION fn_horarios_disponibles(
    p_fecha date, p_personas integer, p_zona_id bigint DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_mensaje  text;
    v_horarios json;
    v_zonas    json;
    v_zona     text := fn_validar_zona(p_zona_id);
    v_otras    text;
BEGIN
    SELECT n.mensaje INTO v_mensaje FROM fn_motivo_no_reservable(p_fecha, NULL, p_personas) n;
    IF v_mensaje IS NOT NULL THEN
        RETURN json_build_object('horarios', '[]'::json, 'zonas', '[]'::json, 'mensaje', v_mensaje);
    END IF;

    WITH candidatos AS (
        SELECT (time '00:00' + make_interval(mins => g))::time AS hora
        FROM generate_series(0, 1439, fn_config('intervalo_horarios_minutos')::integer) g
    ),
    validos AS (
        SELECT c.hora FROM candidatos c
        WHERE NOT EXISTS (SELECT 1 FROM fn_motivo_no_reservable(p_fecha, c.hora, p_personas))
    ),
    libres AS (
        SELECT DISTINCT v.hora, l.zona_id
        FROM validos v
        CROSS JOIN LATERAL fn_mesas_libres(
            p_fecha, v.hora, (v.hora + fn_duracion_reserva(p_personas))::time, p_personas) l
    ),
    por_zona AS (
        SELECT z.id, z.nombre, json_agg(to_char(l.hora, 'HH24:MI') ORDER BY l.hora) AS horarios
        FROM libres l JOIN zonas z ON z.id = l.zona_id
        GROUP BY z.id, z.nombre
    )
    SELECT (SELECT coalesce(json_agg(json_build_object('hora', to_char(h.hora, 'HH24:MI')) ORDER BY h.hora), '[]'::json)
            FROM (SELECT DISTINCT l.hora FROM libres l WHERE p_zona_id IS NULL OR l.zona_id = p_zona_id) h),
           (SELECT coalesce(json_agg(json_build_object('id', p.id, 'nombre', p.nombre, 'horarios', p.horarios) ORDER BY p.id), '[]'::json)
            FROM por_zona p),
           (SELECT string_agg(p.nombre, ', ' ORDER BY p.id) FROM por_zona p)
    INTO v_horarios, v_zonas, v_otras;

    IF json_array_length(v_horarios) = 0 THEN
        v_mensaje := CASE
            WHEN v_otras IS NOT NULL THEN format('No hay horarios en %s, pero sí en %s.', v_zona, v_otras)
            ELSE 'No hay horarios disponibles para esa fecha y número de personas.' END;
    END IF;

    RETURN json_build_object('horarios', v_horarios, 'zonas', v_zonas, 'mensaje', v_mensaje);
END;
$$;
