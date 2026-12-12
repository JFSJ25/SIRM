-- 015: eliminación de la cuenta del cliente (RF-07)
SET client_encoding = 'UTF8';

-- >>> schema.sql
-- Anonimiza la cuenta sin borrar la fila: las reservas y la auditoría se conservan sin identificar a nadie.
-- El correo original queda libre para registrarse otra vez.
CREATE OR REPLACE FUNCTION sp_eliminar_cuenta(p_usuario_id bigint) RETURNS void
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
