-- 006: validación del cliente (RN-11, RN-25)
SET client_encoding = 'UTF8';

DROP FUNCTION IF EXISTS fn_validar_cliente_reserva(bigint, integer);

-- >>> schema.sql
-- Bloquea la fila del cliente: dos solicitudes simultáneas del mismo cliente se atienden una tras otra.
-- El límite cuenta solo las reservas activas que todavía no terminaron.
CREATE OR REPLACE FUNCTION fn_validar_cliente_reserva(
    p_usuario_id bigint, p_fecha date, p_hora_inicio time, p_hora_fin time,
    p_excluir_reserva_id bigint DEFAULT NULL
) RETURNS TABLE (nombre text, correo text, telefono text)
LANGUAGE plpgsql AS $$
DECLARE
    v_cliente usuarios%ROWTYPE;
    v_limite  integer := fn_config('maximo_reservas_activas_cliente')::integer;
BEGIN
    SELECT u.* INTO v_cliente
    FROM usuarios u
    WHERE u.id = p_usuario_id AND u.rol = 'cliente' AND u.estado = 'activo'
    FOR NO KEY UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La cuenta del cliente no existe o está inactiva.' USING DETAIL = 'RN-16';
    END IF;

    -- Una modificación no suma reservas, así que no vuelve a contar el límite
    IF p_excluir_reserva_id IS NULL AND (
        SELECT count(*) FROM reservas r
        WHERE r.usuario_id = p_usuario_id
          AND r.estado IN ('pendiente', 'confirmada')
          AND r.fecha + r.hora_fin > fn_ahora_local()
    ) >= v_limite THEN
        RAISE EXCEPTION 'Se alcanzó el máximo de % reservas activas por cliente.', v_limite USING DETAIL = 'RN-11';
    END IF;

    IF EXISTS (
        SELECT 1 FROM reservas r
        WHERE r.usuario_id = p_usuario_id
          AND r.estado IN ('pendiente', 'confirmada')
          AND r.id IS DISTINCT FROM p_excluir_reserva_id
          AND r.periodo && tsrange(p_fecha + p_hora_inicio, p_fecha + p_hora_fin, '[)')
    ) THEN
        RAISE EXCEPTION 'El cliente ya tiene otra reserva activa en ese horario.' USING DETAIL = 'RN-25';
    END IF;

    RETURN QUERY SELECT v_cliente.nombre::text, v_cliente.correo::text, v_cliente.telefono::text;
END;
$$;
