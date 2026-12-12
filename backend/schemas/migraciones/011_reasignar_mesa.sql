-- 011: reasignación de mesa (RF-37; RN-01, RN-02, RN-17, RN-22)
SET client_encoding = 'UTF8';

-- >>> schema.sql
CREATE OR REPLACE FUNCTION sp_reasignar_mesa(p_actor_id bigint, p_codigo text, p_mesa_id bigint) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_rol      text := fn_rol_actor(p_actor_id);
    v_reserva  reservas%ROWTYPE;
    v_mesa     mesas%ROWTYPE;
    v_anterior jsonb;
    v_nuevo    jsonb;
BEGIN
    IF v_rol = 'cliente' THEN
        RAISE EXCEPTION 'Solo el personal puede reasignar la mesa.' USING DETAIL = 'RN-16';
    END IF;

    v_reserva := fn_bloquear_reserva(p_codigo, p_actor_id, v_rol);

    IF v_reserva.estado NOT IN ('pendiente', 'confirmada') THEN
        RAISE EXCEPTION 'Solo se puede reasignar una reserva pendiente o confirmada.' USING DETAIL = 'RN-15';
    END IF;

    v_anterior := fn_reserva_json(v_reserva.id);
    IF v_reserva.mesa_id = p_mesa_id THEN
        RETURN v_anterior::json;
    END IF;

    SELECT m.* INTO v_mesa FROM mesas m WHERE m.id = p_mesa_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mesa no encontrada.' USING DETAIL = 'NO_ENCONTRADA';
    END IF;
    IF v_mesa.capacidad < v_reserva.numero_personas THEN
        RAISE EXCEPTION 'La mesa % es para % personas y la reserva es de %.',
            v_mesa.numero, v_mesa.capacidad, v_reserva.numero_personas USING DETAIL = 'RN-02';
    END IF;
    IF v_mesa.zona_id <> v_reserva.zona_preferida_id THEN
        RAISE EXCEPTION 'La mesa % no está en la zona que eligió el cliente.', v_mesa.numero USING DETAIL = 'RN-22';
    END IF;

    PERFORM fn_bloquear_fecha(v_reserva.fecha);

    IF NOT EXISTS (
        SELECT 1 FROM fn_mesas_libres(v_reserva.fecha, v_reserva.hora_inicio, v_reserva.hora_fin,
                                      v_reserva.numero_personas, v_reserva.zona_preferida_id, v_reserva.id) l
        WHERE l.mesa_id = p_mesa_id
    ) THEN
        RAISE EXCEPTION 'La mesa % no está disponible en ese horario.', v_mesa.numero USING DETAIL = 'RN-01';
    END IF;

    UPDATE reservas SET mesa_id = p_mesa_id WHERE id = v_reserva.id;

    v_nuevo := fn_reserva_json(v_reserva.id);
    PERFORM fn_auditar_reserva(v_reserva.id, p_actor_id, 'mesa_reasignada', v_anterior, v_nuevo);
    PERFORM fn_notificar_reserva(v_reserva.id,
        format('Cambio de mesa %s', p_codigo),
        format('Tu reserva del %s a las %s ahora es en la mesa %s, %s.',
            to_char(v_reserva.fecha, 'DD/MM/YYYY'), v_nuevo ->> 'hora', v_nuevo ->> 'mesa', v_nuevo ->> 'zona'),
        true);
    RETURN v_nuevo::json;
END;
$$;
