-- 019: contraseña que pone el administrador al restablecer una cuenta (RF-59)
-- Sin rango: no se edita desde la web, como zona_horaria
SET client_encoding = 'UTF8';

INSERT INTO configuracion (clave, valor, descripcion, minimo, maximo) VALUES
    ('contrasena_restablecida', '"Hermos#123"', 'Contraseña que asigna el administrador al restablecer una cuenta', NULL, NULL)
ON CONFLICT (clave) DO NOTHING;
