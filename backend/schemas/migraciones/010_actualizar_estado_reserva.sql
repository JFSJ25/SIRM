-- 010: cambios de estado (RF-33, RF-35, RF-36; RN-13, RN-15, RN-18; sección 7.1)
SET client_encoding = 'UTF8';

DROP PROCEDURE IF EXISTS sp_actualizar_estado_reserva(bigint, text, bigint, boolean);

-- >>> schema.sql
-- Cancelar usa las reglas de sp_cancelar_reserva.
-- El cliente solo puede confirmar su propia reserva pendiente (RF-29).
CREATE OR REPLACE FUNCTION sp_actualizar_estado_reserva(
    p_actor_id bigint, p_codigo text, p_estado text, p_motivo text DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_rol        text;
    v_reserva    reservas%ROWTYPE;
    v_ahora      timestamp := fn_ahora_local();
    v_tolerancia integer := fn_config('tolerancia_llegada_minutos')::integer;
    v_permitidos text[];
BEGIN
    LOCK TABLE reservas IN SHARE ROW EXCLUSIVE MODE;

    IF p_estado = 'cancelada' THEN
        RETURN sp_cancelar_reserva(p_actor_id, p_codigo, p_motivo);
    END IF;

    v_rol := fn_rol_actor(p_actor_id);
    v_reserva := fn_buscar_reserva(p_codigo, p_actor_id, v_rol);

    IF v_rol = 'cliente' AND NOT (v_reserva.estado = 'pendiente' AND p_estado = 'confirmada') THEN
        RAISE EXCEPTION 'Solo el personal puede cambiar el estado de la reserva.' USING DETAIL = 'RN-16';
    END IF;

    -- Estados a los que puede pasar según el actual (sección 7.1)
    v_permitidos := CASE v_reserva.estado
        WHEN 'pendiente'  THEN ARRAY['confirmada', 'no_asistio']
        WHEN 'confirmada' THEN ARRAY['completada', 'no_asistio']
        WHEN 'completada' THEN ARRAY['confirmada', 'no_asistio']
        WHEN 'no_asistio' THEN ARRAY['completada']
        ELSE ARRAY[]::text[]
    END;
    IF p_estado IS NULL OR p_estado <> ALL (v_permitidos) THEN
        RAISE EXCEPTION 'La reserva no puede pasar a ese estado.' USING DETAIL = 'RN-15';
    END IF;

    IF p_estado = 'completada' AND v_reserva.fecha <> v_ahora::date THEN
        RAISE EXCEPTION 'La llegada solo se registra el mismo día de la reserva.' USING DETAIL = 'RN-18';
    END IF;

    IF p_estado = 'no_asistio'
       AND v_ahora < v_reserva.fecha + v_reserva.hora_inicio + make_interval(mins => v_tolerancia) THEN
        RAISE EXCEPTION 'Solo se puede marcar la inasistencia cuando pasan % minutos de la hora reservada.', v_tolerancia
            USING DETAIL = 'RN-13';
    END IF;

    UPDATE reservas SET estado = p_estado WHERE id = v_reserva.id;

    PERFORM fn_auditar_reserva(v_reserva.id, p_actor_id, 'estado_reserva_actualizado',
        jsonb_build_object('estado', v_reserva.estado),
        jsonb_strip_nulls(jsonb_build_object('estado', p_estado, 'motivo', nullif(btrim(p_motivo), ''))));
    PERFORM fn_notificar_reserva(v_reserva.id,
        format('Reserva actualizada %s', p_codigo),
        format(CASE p_estado
                   WHEN 'confirmada' THEN 'Tu reserva del %s a las %s está confirmada.'
                   WHEN 'completada' THEN 'Registramos tu llegada a la reserva del %s a las %s. ¡Gracias por visitarnos!'
                   ELSE 'Tu reserva del %s a las %s se registró como inasistencia.' END,
               to_char(v_reserva.fecha, 'DD/MM/YYYY'), to_char(v_reserva.hora_inicio, 'HH24:MI')),
        false);
    RETURN fn_reserva_json(v_reserva.id)::json;
END;
$$;
