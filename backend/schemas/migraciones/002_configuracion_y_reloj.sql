-- 002: zona horaria configurable y reloj del restaurante (BD-05)
SET client_encoding = 'UTF8';

INSERT INTO configuracion (clave, valor, descripcion)
VALUES ('zona_horaria', '"America/Guayaquil"', 'Zona horaria del restaurante.')
ON CONFLICT (clave) DO NOTHING;

-- >>> schema.sql
-- Lee un parámetro con su tipo: fn_config('x')::integer, fn_config('x') #>> '{}' para texto.
-- Si falta es un fallo de instalación, no una regla: no usa P0001 para que la API responda 500.
CREATE OR REPLACE FUNCTION fn_config(p_clave text) RETURNS jsonb
LANGUAGE plpgsql STABLE AS $$
DECLARE
    v_valor jsonb;
BEGIN
    SELECT c.valor INTO v_valor FROM configuracion c WHERE c.clave = p_clave;
    IF v_valor IS NULL OR v_valor = 'null'::jsonb THEN
        RAISE EXCEPTION 'Falta el parámetro de configuración "%".', p_clave
            USING ERRCODE = 'no_data_found';
    END IF;
    RETURN v_valor;
END;
$$;

-- Única fuente de "ahora": fecha y hora en la zona del restaurante
CREATE OR REPLACE FUNCTION fn_ahora_local() RETURNS timestamp
LANGUAGE sql STABLE AS $$
    SELECT now() AT TIME ZONE (fn_config('zona_horaria') #>> '{}');
$$;
