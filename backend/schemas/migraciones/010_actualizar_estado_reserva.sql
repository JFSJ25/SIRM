-- 010: cambios de estado (RF-33, RF-35, RF-36; RN-13, RN-15, RN-18; sección 7.1)
SET client_encoding = 'UTF8';

DROP PROCEDURE IF EXISTS sp_actualizar_estado_reserva(bigint, text, bigint, boolean);

-- >>> schema.sql
-- Transiciones: pendiente -> confirmada, no_asistio | confirmada -> completada, no_asistio
-- Correcciones: completada -> confirmada, no_asistio | no_asistio -> completada
-- Cancelada es final; cancelar usa las reglas de sp_cancelar_reserva.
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
BEGIN
    IF p_estado = 'cancelada' THEN
        RETURN sp_cancelar_reserva(p_actor_id, p_codigo, p_motivo);
    END IF;

    v_rol := fn_rol_actor(p_actor_id);
    v_reserva := fn_bloquear_reserva(p_codigo, p_actor_id, v_rol);

    IF v_rol = 'cliente' AND NOT (v_reserva.estado = 'pendiente' AND p_estado = 'confirmada') THEN
        RAISE EXCEPTION 'Solo el personal puede cambiar el estado de la reserva.' USING DETAIL = 'RN-16';
    END IF;

    IF (v_reserva.estado, p_estado) NOT IN (
        ('pendiente', 'confirmada'), ('pendiente', 'no_asistio'),
        ('confirmada', 'completada'), ('confirmada', 'no_asistio'),
        ('completada', 'confirmada'), ('completada', 'no_asistio'),
        ('no_asistio', 'completada')
    ) IS NOT FALSE THEN
        RAISE EXCEPTION 'Una reserva en estado "%" no puede pasar a "%".',
            replace(v_reserva.estado, 'no_asistio', 'no asistió'),
            replace(coalesce(p_estado, ''), 'no_asistio', 'no asistió')
            USING DETAIL = 'RN-15';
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
