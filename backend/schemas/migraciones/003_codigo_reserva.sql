-- 003: código único legible RES-AAAAMMDD-NNNN (BD-04, RN-19)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- Contador por fecha. El bloqueo dura hasta el fin de la transacción y evita códigos repetidos.
CREATE OR REPLACE FUNCTION fn_generar_codigo_reserva(p_fecha date) RETURNS text
LANGUAGE plpgsql AS $$
DECLARE
    v_prefijo text := 'RES-' || to_char(p_fecha, 'YYYYMMDD') || '-';
    v_numero integer;
BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('sirm_codigo_reserva'), p_fecha - DATE '2000-01-01');

    SELECT coalesce(max(substr(r.codigo, length(v_prefijo) + 1)::integer), 0) + 1
    INTO v_numero
    FROM reservas r
    WHERE starts_with(r.codigo, v_prefijo);

    RETURN v_prefijo || lpad(v_numero::text, greatest(4, length(v_numero::text)), '0');
END;
$$;
