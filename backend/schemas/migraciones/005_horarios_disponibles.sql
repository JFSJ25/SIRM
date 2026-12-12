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

-- Una fila por cada horario y zona con al menos una mesa libre.
-- Sin p_zona_id devuelve todas las zonas: así la API puede sugerir la otra zona (RF-11).
CREATE OR REPLACE FUNCTION fn_horarios_disponibles(
    p_fecha date, p_personas integer, p_zona_id bigint DEFAULT NULL
) RETURNS TABLE (hora text, zona_id bigint, zona text)
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_motivo record;
BEGIN
    -- Día cerrado, fecha fuera de rango o grupo muy grande: se avisa el motivo
    SELECT * INTO v_motivo FROM fn_motivo_no_reservable(p_fecha, NULL, p_personas);
    IF FOUND THEN
        RAISE EXCEPTION '%', v_motivo.mensaje USING DETAIL = v_motivo.codigo;
    END IF;

    RETURN QUERY
    SELECT DISTINCT to_char(h.inicio, 'HH24:MI'), z.id, z.nombre::text
    FROM (
        -- Todas las horas del día, cada 30 minutos (o el intervalo configurado)
        SELECT (time '00:00' + make_interval(mins => minuto))::time AS inicio
        FROM generate_series(0, 1439, fn_config('intervalo_horarios_minutos')::integer) minuto
    ) h
    CROSS JOIN LATERAL fn_mesas_libres(
        p_fecha, h.inicio, (h.inicio + fn_duracion_reserva(p_personas))::time, p_personas, p_zona_id) libre
    JOIN zonas z ON z.id = libre.zona_id
    WHERE NOT EXISTS (SELECT 1 FROM fn_motivo_no_reservable(p_fecha, h.inicio, p_personas))
    ORDER BY 1, 2;
END;
$$;
