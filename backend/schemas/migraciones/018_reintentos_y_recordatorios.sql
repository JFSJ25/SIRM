-- 018: reintentos de correos y recordatorio nuevo al cambiar la fecha u hora (RF-29, RF-30)
SET client_encoding = 'UTF8';

INSERT INTO configuracion (clave, valor, descripcion, minimo, maximo) VALUES
    ('correo_maximo_intentos', '3', 'Intentos para generar un correo antes de abandonarlo', 1, 10),
    ('correo_minutos_entre_intentos', '5', 'Espera antes de reintentar un correo fallido (minutos)', 1, 120)
ON CONFLICT (clave) DO NOTHING;

-- >>> schema.sql
-- La llama la tarea programada de api-web. Encola un recordatorio por cada reserva que empieza
-- dentro de las próximas 24 horas (configurable) y todavía no tiene uno con su fecha y hora actuales:
-- si la reserva cambia de fecha u hora, se encola otro. Devuelve cuántos encoló.
CREATE OR REPLACE FUNCTION fn_encolar_recordatorios() RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE
    v_ahora timestamp := fn_ahora_local();
    v_limite timestamp := v_ahora + fn_config('recordatorio_horas_antes')::numeric * interval '1 hour';
    v_total integer;
BEGIN
    INSERT INTO notificaciones (usuario_id, reserva_id, canal, destinatario, asunto, contenido)
    SELECT u.id, r.id, 'correo', u.correo, 'Recordatorio de reserva ' || r.codigo, t.contenido
    FROM reservas r
    JOIN usuarios u ON u.id = r.usuario_id
    CROSS JOIN LATERAL (
        SELECT format('Te esperamos el %s a las %s.',
                      to_char(r.fecha, 'DD/MM/YYYY'), to_char(r.hora_inicio, 'HH24:MI')) AS contenido) t
    WHERE r.estado IN ('pendiente', 'confirmada')
      AND r.fecha + r.hora_inicio BETWEEN v_ahora AND v_limite
      AND NOT EXISTS (
          SELECT 1 FROM notificaciones n
          WHERE n.reserva_id = r.id AND n.asunto LIKE 'Recordatorio%' AND n.contenido = t.contenido);

    GET DIAGNOSTICS v_total = ROW_COUNT;
    RETURN v_total;
END;
$$;
