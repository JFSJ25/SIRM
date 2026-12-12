-- 008: modificación de reservas (RF-20, RF-34; RN-08, RN-09, RN-20)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- Busca la reserva y bloquea su fila. Para un cliente, la de otra persona "no existe" (RN-16).
CREATE OR REPLACE FUNCTION fn_bloquear_reserva(p_codigo text, p_actor_id bigint, p_rol text) RETURNS reservas
LANGUAGE plpgsql AS $$
DECLARE
    v_reserva reservas%ROWTYPE;
BEGIN
    SELECT r.* INTO v_reserva
    FROM reservas r
    WHERE r.codigo = p_codigo AND (p_rol <> 'cliente' OR r.usuario_id = p_actor_id)
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Reserva no encontrada.' USING DETAIL = 'NO_ENCONTRADA';
    END IF;
    RETURN v_reserva;
END;
$$;

-- RN-08: el cliente modifica o cancela hasta N horas antes
CREATE OR REPLACE FUNCTION fn_validar_plazo_cliente(p_fecha date, p_hora time) RETURNS void
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_horas numeric := fn_config('limite_cambios_cliente_horas')::numeric;
BEGIN
    IF p_fecha + p_hora < fn_ahora_local() + v_horas * interval '1 hour' THEN
        RAISE EXCEPTION 'Solo puedes modificar o cancelar hasta % horas antes. Contacta al restaurante.', trim_scale(v_horas)
            USING DETAIL = 'RN-08';
    END IF;
END;
$$;

-- Recibe los valores finales de fecha, hora, personas y zona. El código y el estado no cambian.
-- Si algo falla, la excepción deshace todo y la reserva original queda intacta.
CREATE OR REPLACE FUNCTION sp_modificar_reserva(
    p_actor_id bigint, p_codigo text, p_fecha date, p_hora time, p_personas integer, p_zona_id bigint DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_rol         text := fn_rol_actor(p_actor_id);
    v_reserva     reservas%ROWTYPE;
    v_motivo      record;
    v_mismo_turno boolean;
    v_hora_fin    time;
    v_mesa_id     bigint;
    v_anterior    jsonb;
    v_nuevo       jsonb;
BEGIN
    v_reserva := fn_bloquear_reserva(p_codigo, p_actor_id, v_rol);

    IF v_reserva.estado NOT IN ('pendiente', 'confirmada') THEN
        RAISE EXCEPTION 'Solo se puede modificar una reserva pendiente o confirmada.' USING DETAIL = 'RN-15';
    END IF;
    IF v_rol = 'cliente' THEN
        PERFORM fn_validar_plazo_cliente(v_reserva.fecha, v_reserva.hora_inicio);
    ELSIF v_reserva.fecha + v_reserva.hora_fin <= fn_ahora_local() THEN
        RAISE EXCEPTION 'No se puede modificar una reserva que ya terminó.' USING DETAIL = 'RN-05';
    END IF;
    IF p_hora IS NULL THEN
        RAISE EXCEPTION 'Indica la hora de la reserva.' USING DETAIL = 'RN-03';
    END IF;

    v_anterior := fn_reserva_json(v_reserva.id);
    v_mismo_turno := p_fecha = v_reserva.fecha AND p_hora = v_reserva.hora_inicio;

    IF v_mismo_turno AND p_personas = v_reserva.numero_personas
       AND p_zona_id IS NOT DISTINCT FROM v_reserva.zona_preferida_id THEN
        RETURN v_anterior::json;
    END IF;

    -- Sin cambio de fecha ni hora no se exige anticipación (RN-09)
    SELECT * INTO v_motivo FROM fn_motivo_no_reservable(p_fecha, p_hora, p_personas, NOT coalesce(v_mismo_turno, false));
    IF FOUND THEN
        RAISE EXCEPTION '%', v_motivo.mensaje USING DETAIL = v_motivo.codigo;
    END IF;

    PERFORM fn_validar_zona(p_zona_id);
    v_hora_fin := p_hora + fn_duracion_reserva(p_personas);

    IF v_reserva.usuario_id IS NOT NULL THEN
        PERFORM fn_validar_cliente_reserva(v_reserva.usuario_id, p_fecha, p_hora, v_hora_fin, v_reserva.id);
    END IF;

    PERFORM fn_bloquear_fecha(p_fecha);

    -- A igual capacidad conserva la mesa que ya tenía
    SELECT l.mesa_id INTO v_mesa_id
    FROM fn_mesas_libres(p_fecha, p_hora, v_hora_fin, p_personas, p_zona_id, v_reserva.id) l
    ORDER BY l.capacidad, (l.mesa_id = v_reserva.mesa_id) DESC, l.numero
    LIMIT 1;

    IF v_mesa_id IS NULL THEN
        RAISE EXCEPTION 'No hay mesas disponibles en ese horario. Tu reserva original no cambió.' USING DETAIL = 'RN-20';
    END IF;

    UPDATE reservas
    SET fecha = p_fecha, hora_inicio = p_hora, hora_fin = v_hora_fin, numero_personas = p_personas,
        zona_preferida_id = p_zona_id, mesa_id = v_mesa_id
    WHERE id = v_reserva.id;

    v_nuevo := fn_reserva_json(v_reserva.id);
    PERFORM fn_auditar_reserva(v_reserva.id, p_actor_id, 'reserva_modificada', v_anterior, v_nuevo);
    PERFORM fn_notificar_reserva(v_reserva.id,
        format('Reserva modificada %s', p_codigo),
        format('Tu reserva ahora es el %s a las %s para %s. Mesa %s, %s.',
            to_char(p_fecha, 'DD/MM/YYYY'), v_nuevo ->> 'hora',
            CASE WHEN p_personas = 1 THEN '1 persona' ELSE p_personas || ' personas' END,
            v_nuevo ->> 'mesa', v_nuevo ->> 'zona'),
        true);
    RETURN v_nuevo::json;
END;
$$;
