-- 023: reservas que quedaron en una mesa fuera de servicio (RF-60, RN-26)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- 023: reservas que necesitan otra mesa (RF-60, RN-26)

-- Reservas activas sin terminar cuya mesa está desactivada o bloqueada en su horario, o cuya fecha está cerrada.
-- Se calcula en cada consulta: la reserva deja de salir al cambiarla de mesa, modificarla o cancelarla.
-- hay_mesa: existe otra mesa libre para el mismo horario, grupo y zona.
CREATE OR REPLACE FUNCTION fn_reservas_por_reubicar() RETURNS TABLE (
    codigo text, nombre_contacto text, telefono_contacto text, fecha text, hora text,
    personas integer, mesa integer, zona text, motivo text, hay_mesa boolean
)
LANGUAGE sql STABLE AS $$
    SELECT d.codigo, d.nombre_contacto, d.telefono_contacto,
           to_char(d.fecha, 'YYYY-MM-DD'), to_char(d.hora_inicio, 'HH24:MI'), d.personas, d.mesa, d.zona,
           CASE WHEN c.fecha IS NOT NULL THEN concat_ws(': ', 'Fecha cerrada', c.motivo)
                WHEN b.motivo IS NOT NULL THEN 'Bloqueo: ' || b.motivo
                ELSE 'Mesa desactivada' END,
           c.fecha IS NULL AND EXISTS (
               SELECT 1 FROM fn_mesas_libres(d.fecha, d.hora_inicio, d.hora_fin, d.personas,
                                             d.zona_preferida_id, d.id::bigint))
    FROM v_reservas_detalle d
    JOIN mesas m ON m.id = d.mesa_id
    LEFT JOIN fechas_cerradas c ON c.fecha = d.fecha
    LEFT JOIN LATERAL (
        SELECT q.motivo FROM bloqueos q
        WHERE (q.mesa_id IS NULL OR q.mesa_id = d.mesa_id)
          AND d.fecha BETWEEN q.fecha_inicio AND q.fecha_fin
          AND (q.hora_inicio IS NULL OR (q.hora_inicio < d.hora_fin AND q.hora_fin > d.hora_inicio))
        ORDER BY q.id
        LIMIT 1) b ON true
    WHERE d.estado IN ('pendiente', 'confirmada')
      AND d.fecha + d.hora_fin > fn_ahora_local()
      AND (NOT m.activa OR c.fecha IS NOT NULL OR b.motivo IS NOT NULL)
    ORDER BY d.fecha, d.hora_inicio, d.mesa;
$$;
