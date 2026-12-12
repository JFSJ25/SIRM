-- 016: administración del local (RF-42, RF-45, RF-48)
SET client_encoding = 'UTF8';

-- RF-48: rango permitido de cada parámetro. Sin rango (zona_horaria) no se edita desde la web.
ALTER TABLE configuracion ADD COLUMN IF NOT EXISTS minimo numeric;
ALTER TABLE configuracion ADD COLUMN IF NOT EXISTS maximo numeric;

UPDATE configuracion c
SET descripcion = d.descripcion, minimo = d.minimo, maximo = d.maximo
FROM (VALUES
    ('alerta_inasistencias_cantidad',     'Inasistencias para mostrar una alerta',                          1,  20),
    ('alerta_inasistencias_periodo_dias', 'Días en que se cuentan las inasistencias',                       1,  365),
    ('anticipacion_maxima_dias',          'Anticipación máxima para reservar (días)',                       1,  365),
    ('anticipacion_minima_horas',         'Anticipación mínima para reservar (horas)',                      0,  72),
    ('duracion_reserva_hasta_6_minutos',  'Duración para grupos de hasta 6 personas (minutos)',             30, 240),
    ('duracion_reserva_mas_de_6_minutos', 'Duración para grupos de 7 a 10 personas (minutos)',              30, 240),
    ('intervalo_horarios_minutos',        'Intervalo entre los horarios ofrecidos (minutos)',               15, 120),
    ('limite_cambios_cliente_horas',      'Horas antes en que el cliente todavía puede modificar o cancelar', 0, 72),
    ('maximo_caracteres_observaciones',   'Longitud máxima de las observaciones (caracteres)',              1,  200),
    ('maximo_personas_reserva',           'Máximo de personas por reserva',                                 1,  10),
    ('maximo_reservas_activas_cliente',   'Máximo de reservas activas por cliente',                         1,  20),
    ('recordatorio_horas_antes',          'Anticipación del recordatorio por correo (horas)',               0,  168),
    ('tolerancia_llegada_minutos',        'Tolerancia de llegada antes de marcar inasistencia (minutos)',   0,  120),
    ('zona_horaria',                      'Zona horaria del restaurante',                                   NULL, NULL)
) AS d (clave, descripcion, minimo, maximo)
WHERE c.clave = d.clave;

ALTER TABLE configuracion DROP CONSTRAINT IF EXISTS configuracion_valor_en_rango;
ALTER TABLE configuracion ADD CONSTRAINT configuracion_valor_en_rango CHECK (
    minimo IS NULL
    OR CASE WHEN jsonb_typeof(valor) = 'number' THEN valor::numeric BETWEEN minimo AND maximo ELSE false END);

-- RF-42. No deja una reserva próxima en una mesa más chica que el grupo (RN-02).
-- Cambiar la zona lo impide la llave foránea si algún cliente la eligió para esa mesa (RN-22).
CREATE OR REPLACE FUNCTION sp_editar_mesa(
    p_mesa_id bigint, p_numero integer, p_capacidad integer, p_zona_id bigint
) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
    v_personas integer;
BEGIN
    LOCK TABLE reservas IN SHARE ROW EXCLUSIVE MODE;

    SELECT max(r.numero_personas) INTO v_personas
    FROM reservas r
    WHERE r.mesa_id = p_mesa_id
      AND r.estado IN ('pendiente', 'confirmada')
      AND r.fecha + r.hora_fin > fn_ahora_local();

    IF p_capacidad < v_personas THEN
        RAISE EXCEPTION 'La mesa tiene una reserva próxima para % personas. Reasígnala antes de reducir la capacidad.', v_personas
            USING DETAIL = 'RF-42';
    END IF;

    UPDATE mesas SET numero = p_numero, capacidad = p_capacidad, zona_id = p_zona_id WHERE id = p_mesa_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mesa no encontrada.' USING DETAIL = 'NO_ENCONTRADA';
    END IF;
END;
$$;

-- RF-45: reservas activas que todavía no empiezan. p_mesa_id NULL = todo el restaurante.
-- Para un bloqueo se indican también las fechas y, si no es de día completo, las horas.
DROP FUNCTION IF EXISTS fn_reservas_futuras_mesa(bigint);
CREATE OR REPLACE FUNCTION fn_reservas_futuras_mesa(
    p_mesa_id bigint, p_desde date DEFAULT NULL, p_hasta date DEFAULT NULL,
    p_hora_inicio time DEFAULT NULL, p_hora_fin time DEFAULT NULL
) RETURNS TABLE (
    codigo text, nombre_contacto text, telefono_contacto text, fecha text, hora text, personas integer, mesa integer, estado text
)
LANGUAGE sql STABLE AS $$
    SELECT d.codigo, d.nombre_contacto, d.telefono_contacto,
           to_char(d.fecha, 'YYYY-MM-DD'), to_char(d.hora_inicio, 'HH24:MI'), d.personas, d.mesa, d.estado
    FROM v_reservas_detalle d
    WHERE (p_mesa_id IS NULL OR d.mesa_id = p_mesa_id)
      AND d.estado IN ('pendiente', 'confirmada')
      AND d.fecha + d.hora_inicio > fn_ahora_local()
      AND (p_desde IS NULL OR d.fecha BETWEEN p_desde AND p_hasta)
      AND (p_hora_inicio IS NULL OR (d.hora_inicio < p_hora_fin AND d.hora_fin > p_hora_inicio))
    ORDER BY d.fecha, d.hora_inicio, d.mesa;
$$;
