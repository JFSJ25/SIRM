-- 003: código único legible RES-AAAAMMDD-NNNN (BD-04, RN-19)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- Toma el último número usado en esa fecha y suma 1
CREATE OR REPLACE FUNCTION fn_generar_codigo_reserva(p_fecha date) RETURNS text
LANGUAGE plpgsql AS $$
DECLARE
    v_prefijo text := 'RES-' || to_char(p_fecha, 'YYYYMMDD') || '-';
    v_ultimo  integer;
BEGIN
    SELECT coalesce(max(right(codigo, 4)::integer), 0) INTO v_ultimo
    FROM reservas
    WHERE codigo LIKE v_prefijo || '%';

    RETURN v_prefijo || lpad((v_ultimo + 1)::text, 4, '0');
END;
$$;
