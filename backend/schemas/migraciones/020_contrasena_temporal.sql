-- 020: al restablecer una cuenta, la API genera una contraseña temporal al azar (RF-59)
-- Ya no hay una contraseña fija para todos en la configuración (ISO/IEC 27001:2022, control 5.17)
SET client_encoding = 'UTF8';

DELETE FROM configuracion WHERE clave = 'contrasena_restablecida';
