-- 007: creación de reservas (RF-14 a RF-17, RF-32; RN-01, RN-02, RN-10, RN-22 a RN-24)
SET client_encoding = 'UTF8';

DROP PROCEDURE IF EXISTS sp_crear_reserva_cliente(bigint, text, bigint, date, time, time, smallint, text);
DROP PROCEDURE IF EXISTS sp_crear_reserva_personal(bigint, text, text, bigint, date, time, time, smallint, text, text);
DROP FUNCTION IF EXISTS fn_crear_reserva_interna(bigint, bigint, text, text, bigint, date, time, time, smallint, text, text);

-- >>> schema.sql
-- Rol del usuario que actúa. Las rutinas lo leen de la base; no confían en lo que diga la API.
CREATE OR REPLACE FUNCTION fn_rol_actor(p_actor_id bigint) RETURNS text
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_rol text;
BEGIN
    SELECT u.rol INTO v_rol FROM usuarios u WHERE u.id = p_actor_id AND u.estado = 'activo';
    IF v_rol IS NULL THEN
        RAISE EXCEPTION 'La cuenta no existe o está inactiva.' USING DETAIL = 'RN-16';
    END IF;
    RETURN v_rol;
END;
$$;

CREATE OR REPLACE FUNCTION fn_reserva_json(p_reserva_id bigint) RETURNS jsonb
LANGUAGE sql STABLE AS $$
    SELECT jsonb_build_object(
        'id', d.id, 'codigo', d.codigo,
        'fecha', to_char(d.fecha, 'YYYY-MM-DD'),
        'hora', to_char(d.hora_inicio, 'HH24:MI'),
        'hora_fin', to_char(d.hora_fin, 'HH24:MI'),
        'personas', d.personas, 'mesa', d.mesa, 'zona', d.zona,
        'zona_preferida_id', d.zona_preferida_id,
        'estado', d.estado, 'observaciones', d.observaciones, 'origen', d.origen,
        'nombre_contacto', d.nombre_contacto, 'telefono_contacto', d.telefono_contacto)
    FROM v_reservas_detalle d
    WHERE d.id = p_reserva_id::text;
$$;

-- RN-21. No guarda nombre ni teléfono, para que el historial siga siendo anónimo si se elimina la cuenta (RF-07).
CREATE OR REPLACE FUNCTION fn_auditar_reserva(
    p_reserva_id bigint, p_actor_id bigint, p_accion text, p_anterior jsonb, p_nuevo jsonb
) RETURNS void
LANGUAGE sql AS $$
    INSERT INTO auditoria (reserva_id, usuario_id, accion, valor_anterior, valor_nuevo)
    VALUES (p_reserva_id, p_actor_id, p_accion,
            p_anterior - 'nombre_contacto' - 'telefono_contacto',
            p_nuevo - 'nombre_contacto' - 'telefono_contacto');
$$;

-- Guarda la notificación de la app y, si se pide, deja el correo pendiente para la tarea de api-web.
-- RN-24: las reservas sin cuenta no se notifican.
CREATE OR REPLACE FUNCTION fn_notificar_reserva(
    p_reserva_id bigint, p_asunto text, p_contenido text, p_con_correo boolean
) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
    v_usuario_id bigint;
    v_correo     text;
BEGIN
    SELECT u.id, u.correo INTO v_usuario_id, v_correo
    FROM reservas r
    JOIN usuarios u ON u.id = r.usuario_id
    WHERE r.id = p_reserva_id;

    IF v_usuario_id IS NULL THEN
        RETURN;
    END IF;

    INSERT INTO notificaciones (usuario_id, reserva_id, canal, asunto, contenido, estado, enviada_en)
    VALUES (v_usuario_id, p_reserva_id, 'in_app', p_asunto, p_contenido, 'enviada', now());

    IF p_con_correo THEN
        INSERT INTO notificaciones (usuario_id, reserva_id, canal, destinatario, asunto, contenido)
        VALUES (v_usuario_id, p_reserva_id, 'correo', v_correo, p_asunto, p_contenido);
    END IF;
END;
$$;

-- Con cuenta (p_usuario_id), el nombre y el teléfono salen de la cuenta.
CREATE OR REPLACE FUNCTION fn_crear_reserva_interna(
    p_actor_id bigint, p_usuario_id bigint, p_nombre text, p_telefono text,
    p_fecha date, p_hora time, p_personas integer, p_zona_id bigint,
    p_observaciones text, p_origen text, p_estado text
) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_motivo        record;
    v_nombre        text := nullif(btrim(p_nombre), '');
    v_telefono      text := nullif(btrim(p_telefono), '');
    v_observaciones text := nullif(btrim(p_observaciones), '');
    v_maximo        integer := fn_config('maximo_caracteres_observaciones')::integer;
    v_hora_fin      time;
    v_mesa_id       bigint;
    v_id            bigint;
    v_reserva       jsonb;
BEGIN
    -- RN-01: las reservas se procesan de una en una. Si llegan dos a la vez, la segunda
    -- espera a que termine la primera y ya encuentra la mesa ocupada.
    LOCK TABLE reservas IN SHARE ROW EXCLUSIVE MODE;

    IF p_hora IS NULL THEN
        RAISE EXCEPTION 'Indica la hora de la reserva.' USING DETAIL = 'RN-03';
    END IF;

    SELECT * INTO v_motivo FROM fn_motivo_no_reservable(p_fecha, p_hora, p_personas);
    IF FOUND THEN
        RAISE EXCEPTION '%', v_motivo.mensaje USING DETAIL = v_motivo.codigo;
    END IF;

    IF length(v_observaciones) > v_maximo THEN
        RAISE EXCEPTION 'Las observaciones admiten un máximo de % caracteres.', v_maximo USING DETAIL = 'RN-23';
    END IF;

    v_hora_fin := p_hora + fn_duracion_reserva(p_personas);

    IF p_usuario_id IS NOT NULL THEN
        SELECT c.nombre, c.telefono INTO v_nombre, v_telefono
        FROM fn_validar_cliente_reserva(p_usuario_id, p_fecha, p_hora, v_hora_fin) c;
    END IF;

    IF v_nombre IS NULL OR v_telefono IS NULL THEN
        RAISE EXCEPTION 'La reserva necesita un nombre y un teléfono de contacto.' USING DETAIL = 'RN-24';
    END IF;

    -- RF-15: la mesa libre de menor capacidad suficiente
    SELECT l.mesa_id INTO v_mesa_id
    FROM fn_mesas_libres(p_fecha, p_hora, v_hora_fin, p_personas, p_zona_id) l
    ORDER BY l.capacidad, l.numero
    LIMIT 1;

    IF v_mesa_id IS NULL THEN
        RAISE EXCEPTION 'No hay mesas disponibles en ese horario. Elige otro horario u otra zona.' USING DETAIL = 'RN-01';
    END IF;

    INSERT INTO reservas (codigo, usuario_id, nombre_contacto, telefono_contacto, mesa_id, zona_preferida_id,
                          fecha, hora_inicio, hora_fin, numero_personas, estado, observaciones, origen)
    VALUES (fn_generar_codigo_reserva(p_fecha), p_usuario_id, v_nombre, v_telefono, v_mesa_id, p_zona_id,
            p_fecha, p_hora, v_hora_fin, p_personas, p_estado, v_observaciones, p_origen)
    RETURNING id INTO v_id;

    v_reserva := fn_reserva_json(v_id);
    PERFORM fn_auditar_reserva(v_id, p_actor_id, 'reserva_creada', NULL, v_reserva);
    RETURN v_reserva::json;
END;
$$;

CREATE OR REPLACE FUNCTION sp_crear_reserva_cliente(
    p_usuario_id bigint, p_fecha date, p_hora time, p_personas integer,
    p_zona_id bigint DEFAULT NULL, p_observaciones text DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_reserva json;
BEGIN
    v_reserva := fn_crear_reserva_interna(p_usuario_id, p_usuario_id, NULL, NULL,
        p_fecha, p_hora, p_personas, p_zona_id, p_observaciones, 'cliente', 'confirmada');

    PERFORM fn_notificar_reserva((v_reserva ->> 'id')::bigint,
        format('Reserva confirmada %s', v_reserva ->> 'codigo'),
        format('Tu reserva para el %s a las %s fue confirmada. Mesa %s, %s.',
            to_char(p_fecha, 'DD/MM/YYYY'), v_reserva ->> 'hora', v_reserva ->> 'mesa', v_reserva ->> 'zona'),
        true);
    RETURN v_reserva;
END;
$$;

-- RF-32: nace Pendiente. Con cuenta se envía p_usuario_id; sin cuenta, nombre y teléfono.
CREATE OR REPLACE FUNCTION sp_crear_reserva_personal(
    p_actor_id bigint, p_usuario_id bigint, p_nombre text, p_telefono text,
    p_fecha date, p_hora time, p_personas integer,
    p_zona_id bigint DEFAULT NULL, p_observaciones text DEFAULT NULL, p_origen text DEFAULT 'telefono'
) RETURNS json
LANGUAGE plpgsql AS $$
DECLARE
    v_reserva json;
BEGIN
    IF fn_rol_actor(p_actor_id) = 'cliente' THEN
        RAISE EXCEPTION 'No tienes permiso para registrar reservas de otras personas.' USING DETAIL = 'RN-16';
    END IF;
    IF p_origen IS NULL OR p_origen NOT IN ('telefono', 'presencial') THEN
        RAISE EXCEPTION 'El origen debe ser telefónico o presencial.' USING DETAIL = 'RF-32';
    END IF;

    v_reserva := fn_crear_reserva_interna(p_actor_id, p_usuario_id, p_nombre, p_telefono,
        p_fecha, p_hora, p_personas, p_zona_id, p_observaciones, p_origen, 'pendiente');

    PERFORM fn_notificar_reserva((v_reserva ->> 'id')::bigint,
        format('Reserva registrada %s', v_reserva ->> 'codigo'),
        format('Registramos tu reserva para el %s a las %s. Está pendiente de confirmación. Mesa %s, %s.',
            to_char(p_fecha, 'DD/MM/YYYY'), v_reserva ->> 'hora', v_reserva ->> 'mesa', v_reserva ->> 'zona'),
        true);
    RETURN v_reserva;
END;
$$;
