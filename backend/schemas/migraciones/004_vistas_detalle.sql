-- 004: vistas de detalle sin zona horaria fija; agrega hora_fin y mesas reservadas (RF-40)
SET client_encoding = 'UTF8';

-- >>> schema.sql
CREATE OR REPLACE VIEW v_reservas_detalle AS
SELECT r.id::text                AS id,
       r.codigo::text            AS codigo,
       r.nombre_contacto::text   AS nombre_contacto,
       r.telefono_contacto::text AS telefono_contacto,
       r.fecha,
       r.hora_inicio,
       r.numero_personas::integer AS personas,
       m.numero::integer         AS mesa,
       z.nombre::text            AS zona,
       r.estado::text            AS estado,
       r.origen::text            AS origen,
       r.observaciones::text     AS observaciones,
       r.usuario_id,
       r.hora_fin,
       r.mesa_id,
       r.zona_preferida_id
FROM reservas r
JOIN mesas m ON m.id = r.mesa_id
JOIN zonas z ON z.id = m.zona_id;

CREATE OR REPLACE VIEW v_resumen_diario AS
WITH del_dia AS (
    SELECT r.estado, r.numero_personas, r.mesa_id,
           r.estado IN ('pendiente', 'confirmada') AS activa
    FROM reservas r
    WHERE r.fecha = fn_ahora_local()::date
)
SELECT (SELECT count(*)::integer FROM del_dia WHERE activa)                          AS reservas_activas_hoy,
       (SELECT coalesce(sum(numero_personas), 0)::integer FROM del_dia WHERE activa) AS comensales_hoy,
       (SELECT count(*)::integer FROM del_dia WHERE estado = 'pendiente')            AS pendientes_hoy,
       (SELECT count(*)::integer FROM mesas WHERE activa)                            AS mesas_activas,
       (SELECT count(*)::integer FROM mesas)                                         AS total_mesas,
       (SELECT coalesce(sum(capacidad), 0)::integer FROM mesas WHERE activa)         AS plazas_activas,
       (SELECT count(*)::integer FROM del_dia WHERE estado <> 'cancelada')           AS total_reservas_hoy,
       (SELECT count(DISTINCT mesa_id)::integer FROM del_dia WHERE activa)           AS mesas_reservadas_hoy;

CREATE OR REPLACE VIEW v_auditoria_detalle AS
SELECT a.id::text                                 AS id,
       to_char(t.fecha_local, 'YYYY-MM-DD')       AS fecha,
       to_char(t.fecha_local, 'HH24:MI')          AS hora,
       coalesce(u.nombre, 'Sistema')::text        AS actor,
       a.accion::text                             AS accion,
       coalesce(r.codigo, '—')::text              AS referencia,
       concat_ws(' → ', a.valor_anterior::text, a.valor_nuevo::text) AS detalle,
       a.fecha_hora,
       a.id                                       AS id_orden
FROM auditoria a
CROSS JOIN LATERAL (
    SELECT a.fecha_hora AT TIME ZONE (fn_config('zona_horaria') #>> '{}') AS fecha_local
) t
LEFT JOIN usuarios u ON u.id = a.usuario_id
LEFT JOIN reservas r ON r.id = a.reserva_id;
