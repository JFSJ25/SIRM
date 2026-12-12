-- 009: cancelación (RF-21, RF-34; RN-08, RN-09, BD-06)
SET client_encoding = 'UTF8';

DROP PROCEDURE IF EXISTS sp_cancelar_reserva_cliente(bigint, text);

-- >>> schema.sql
-- El motivo se guarda en auditoria.valor_nuevo. Es obligatorio para personal y administrador.
CREATE OR REPLACE FUNCTION sp_cancelar_reserva(
    p_actor_id bigint, p_codigo text, p_motivo text DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_rol     text := fn_rol_actor(p_actor_id);
    v_motivo  text := nullif(btrim(p_motivo), '');
    v_reserva reservas%ROWTYPE;
BEGIN
    LOCK TABLE reservas IN SHARE ROW EXCLUSIVE MODE;
    v_reserva := fn_buscar_reserva(p_codigo, p_actor_id, v_rol);

    IF v_reserva.estado NOT IN ('pendiente', 'confirmada') THEN
        RAISE EXCEPTION 'Solo se puede cancelar una reserva pendiente o confirmada.' USING DETAIL = 'RN-15';
    END IF;
    IF v_rol = 'cliente' THEN
        PERFORM fn_validar_plazo_cliente(v_reserva.fecha, v_reserva.hora_inicio);
    ELSIF v_motivo IS NULL THEN
        RAISE EXCEPTION 'Indica el motivo de la cancelación.' USING DETAIL = 'RN-09';
    END IF;

    UPDATE reservas SET estado = 'cancelada' WHERE id = v_reserva.id;

    PERFORM fn_auditar_reserva(v_reserva.id, p_actor_id, 'reserva_cancelada',
        jsonb_build_object('estado', v_reserva.estado),
        jsonb_strip_nulls(jsonb_build_object('estado', 'cancelada', 'motivo', v_motivo)));
    PERFORM fn_notificar_reserva(v_reserva.id,
        format('Reserva cancelada %s', p_codigo),
        format('%s para el %s a las %s.',
            CASE WHEN v_rol = 'cliente' THEN 'Cancelaste tu reserva' ELSE 'El restaurante canceló tu reserva' END,
            to_char(v_reserva.fecha, 'DD/MM/YYYY'), to_char(v_reserva.hora_inicio, 'HH24:MI')),
        true);
    RETURN fn_reserva_json(v_reserva.id)::json;
END;
$$;
