-- 021: límite de contraseñas incorrectas seguidas al ingresar (RNF-41; NIST SP 800-63B-4, 3.2.2)
SET client_encoding = 'UTF8';

ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS intentos_fallidos smallint NOT NULL DEFAULT 0 CHECK (intentos_fallidos >= 0),
    ADD COLUMN IF NOT EXISTS bloqueado_hasta timestamptz;

INSERT INTO configuracion (clave, valor, descripcion, minimo, maximo) VALUES
    ('ingreso_maximo_intentos', '10', 'Contraseñas incorrectas seguidas antes de pausar el ingreso de una cuenta', 1, 100),
    ('ingreso_minutos_espera', '15', 'Duración de la pausa del ingreso (minutos)', 1, 1440)
ON CONFLICT (clave) DO NOTHING;

-- >>> schema.sql
-- La llaman las dos APIs después de comparar la contraseña, así los fallos en la web y en la app se suman.
-- Al llegar al máximo pausa el ingreso y empieza a contar de nuevo; un ingreso correcto borra la cuenta.
CREATE OR REPLACE FUNCTION fn_registrar_ingreso(p_usuario_id bigint, p_correcto boolean) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
    v_maximo integer := fn_config('ingreso_maximo_intentos')::integer;
    v_espera interval := fn_config('ingreso_minutos_espera')::integer * interval '1 minute';
BEGIN
    IF p_correcto THEN
        UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL
        WHERE id = p_usuario_id AND (intentos_fallidos > 0 OR bloqueado_hasta IS NOT NULL);
        RETURN;
    END IF;

    -- Un solo UPDATE: dos fallos a la vez cuentan como dos
    UPDATE usuarios
    SET intentos_fallidos = CASE WHEN intentos_fallidos + 1 >= v_maximo THEN 0 ELSE intentos_fallidos + 1 END,
        bloqueado_hasta = CASE WHEN intentos_fallidos + 1 >= v_maximo THEN now() + v_espera ELSE bloqueado_hasta END
    WHERE id = p_usuario_id;
END;
$$;
