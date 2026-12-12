-- 014: recordatorios por correo (RF-29)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- La llama la tarea programada de api-web. Encola un recordatorio por cada reserva que empieza
-- dentro de las próximas 24 horas (configurable) y todavía no tiene uno. Devuelve cuántos encoló.
CREATE OR REPLACE FUNCTION fn_encolar_recordatorios() RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE
    v_ahora timestamp := fn_ahora_local();
    v_limite timestamp := v_ahora + fn_config('recordatorio_horas_antes')::numeric * interval '1 hour';
    v_total integer;
BEGIN
    INSERT INTO notificaciones (usuario_id, reserva_id, canal, destinatario, asunto, contenido)
    SELECT u.id, r.id, 'correo', u.correo,
           'Recordatorio de reserva ' || r.codigo,
           format('Te esperamos el %s a las %s.', to_char(r.fecha, 'DD/MM/YYYY'), to_char(r.hora_inicio, 'HH24:MI'))
    FROM reservas r
    JOIN usuarios u ON u.id = r.usuario_id
    WHERE r.estado IN ('pendiente', 'confirmada')
      AND r.fecha + r.hora_inicio BETWEEN v_ahora AND v_limite
      AND NOT EXISTS (
          SELECT 1 FROM notificaciones n
          WHERE n.reserva_id = r.id AND n.asunto LIKE 'Recordatorio%');

    GET DIAGNOSTICS v_total = ROW_COUNT;
    RETURN v_total;
END;
$$;
