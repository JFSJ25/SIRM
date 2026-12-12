-- 014: recordatorios por correo (RF-29)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- La llama solo la tarea programada de api-web. Devuelve cuántos recordatorios encoló.
-- La constancia queda en auditoria para no repetirlos; si la reserva se modifica después, se recuerda de nuevo.
-- No recuerda reservas creadas o modificadas cuando ya faltaba menos que el plazo: acaban de recibir su correo.
CREATE OR REPLACE FUNCTION fn_encolar_recordatorios() RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE
    v_ahora   timestamp := fn_ahora_local();
    v_zona    text := fn_config('zona_horaria') #>> '{}';
    v_plazo   interval := fn_config('recordatorio_horas_antes')::numeric * interval '1 hour';
    v_total   integer := 0;
    v_reserva record;
BEGIN
    FOR v_reserva IN
        SELECT r.id, r.codigo, r.fecha, r.hora_inicio, u.id AS usuario_id, u.correo
        FROM reservas r
        JOIN usuarios u ON u.id = r.usuario_id AND u.estado = 'activo'
        CROSS JOIN LATERAL (
            SELECT greatest(r.creada_en, max(a.fecha_hora)) AS momento
            FROM auditoria a
            WHERE a.reserva_id = r.id AND a.accion = 'reserva_modificada'
        ) cambio
        WHERE r.estado IN ('pendiente', 'confirmada')
          AND r.fecha + r.hora_inicio > v_ahora
          AND r.fecha + r.hora_inicio <= v_ahora + v_plazo
          AND cambio.momento AT TIME ZONE v_zona <= r.fecha + r.hora_inicio - v_plazo
          AND NOT EXISTS (
              SELECT 1 FROM auditoria a
              WHERE a.reserva_id = r.id AND a.accion = 'recordatorio_encolado' AND a.fecha_hora >= cambio.momento)
        FOR UPDATE OF r SKIP LOCKED
    LOOP
        INSERT INTO notificaciones (usuario_id, reserva_id, canal, destinatario, asunto, contenido)
        VALUES (v_reserva.usuario_id, v_reserva.id, 'correo', v_reserva.correo,
                format('Recordatorio de reserva %s', v_reserva.codigo),
                format('Te esperamos el %s a las %s.',
                       to_char(v_reserva.fecha, 'DD/MM/YYYY'), to_char(v_reserva.hora_inicio, 'HH24:MI')));
        PERFORM fn_auditar_reserva(v_reserva.id, NULL, 'recordatorio_encolado', NULL, NULL);
        v_total := v_total + 1;
    END LOOP;
    RETURN v_total;
END;
$$;
