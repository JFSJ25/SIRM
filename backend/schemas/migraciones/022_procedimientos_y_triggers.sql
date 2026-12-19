-- 022: sp_eliminar_cuenta y sp_editar_mesa pasan a procedimientos (CALL) y tres triggers nuevos
SET client_encoding = 'UTF8';

BEGIN;

-- CREATE OR REPLACE no convierte una función en procedimiento: hay que borrarla antes
DROP ROUTINE IF EXISTS sp_eliminar_cuenta(bigint);
DROP ROUTINE IF EXISTS sp_editar_mesa(bigint, integer, integer, bigint);

-- >>> schema.sql
CREATE OR REPLACE PROCEDURE sp_eliminar_cuenta(p_usuario_id bigint)
LANGUAGE plpgsql AS $$
BEGIN
    LOCK TABLE reservas IN SHARE ROW EXCLUSIVE MODE;

    IF fn_rol_actor(p_usuario_id) <> 'cliente' THEN
        RAISE EXCEPTION 'Solo un cliente puede eliminar su cuenta.' USING DETAIL = 'RN-16';
    END IF;

    IF EXISTS (SELECT 1 FROM fn_reservas_usuario(p_usuario_id) r WHERE r.proxima) THEN
        RAISE EXCEPTION 'Cancela tus próximas reservas antes de eliminar la cuenta.' USING DETAIL = 'RF-07';
    END IF;

    UPDATE usuarios
    SET nombre = 'Cuenta eliminada', correo = format('eliminada-%s@sirm.invalid', id), telefono = NULL,
        contrasena_hash = 'eliminada', estado = 'inactivo'
    WHERE id = p_usuario_id;

    UPDATE reservas
    SET nombre_contacto = 'Cuenta eliminada', telefono_contacto = '-', observaciones = NULL
    WHERE usuario_id = p_usuario_id;

    -- Guardan el correo en "destinatario"
    DELETE FROM notificaciones WHERE usuario_id = p_usuario_id;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_editar_mesa(
    p_mesa_id bigint, p_numero integer, p_capacidad integer, p_zona_id bigint
)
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

-- 022: triggers que protegen los datos aunque el cambio se haga a mano en pgAdmin

-- configuracion.actualizado_en se mantiene sola
CREATE OR REPLACE FUNCTION fn_marcar_configuracion() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.actualizado_en := now();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER configuracion_marcar_actualizacion
    BEFORE UPDATE ON configuracion
    FOR EACH ROW EXECUTE FUNCTION fn_marcar_configuracion();

-- RN-21: la auditoría solo admite registros nuevos
CREATE OR REPLACE FUNCTION fn_proteger_auditoria() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'La auditoría no se puede modificar ni eliminar.' USING DETAIL = 'RN-21';
END;
$$;

CREATE OR REPLACE TRIGGER auditoria_solo_insercion
    BEFORE UPDATE OR DELETE ON auditoria
    FOR EACH ROW EXECUTE FUNCTION fn_proteger_auditoria();

-- RN-02: última defensa, como reservas_mesa_sin_solapamiento para RN-01.
-- Un CHECK no puede consultar otra tabla; por eso es un trigger.
CREATE OR REPLACE FUNCTION fn_validar_capacidad_mesa() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    v_capacidad integer;
BEGIN
    SELECT m.capacidad INTO v_capacidad FROM mesas m WHERE m.id = NEW.mesa_id;
    IF NEW.numero_personas > v_capacidad THEN
        RAISE EXCEPTION 'La mesa es para % personas y la reserva es de %.', v_capacidad, NEW.numero_personas
            USING DETAIL = 'RN-02';
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER reservas_validar_capacidad
    BEFORE INSERT OR UPDATE OF mesa_id, numero_personas ON reservas
    FOR EACH ROW EXECUTE FUNCTION fn_validar_capacidad_mesa();

COMMIT;
