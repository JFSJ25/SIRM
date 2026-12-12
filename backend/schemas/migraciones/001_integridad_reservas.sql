-- 001: integridad de reservas (BD-01, BD-02 y BD-03)
SET client_encoding = 'UTF8';

-- BD-01: necesaria para reservas_mesa_sin_solapamiento
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;

-- BD-02: la FK compuesta no se verifica cuando zona_preferida_id es NULL
ALTER TABLE reservas DROP CONSTRAINT IF EXISTS reservas_mesa_id_fkey;
ALTER TABLE reservas ADD CONSTRAINT reservas_mesa_id_fkey
    FOREIGN KEY (mesa_id) REFERENCES mesas (id) ON DELETE RESTRICT;

-- >>> schema.sql
-- BD-03: actualizada_en se mantiene sola
CREATE OR REPLACE FUNCTION fn_marcar_actualizacion() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.actualizada_en := now();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER reservas_marcar_actualizacion
    BEFORE UPDATE ON reservas
    FOR EACH ROW EXECUTE FUNCTION fn_marcar_actualizacion();
