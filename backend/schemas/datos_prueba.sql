-- Datos ficticios para pruebas y demo (BD-08). Aplicar después de schema.sql, en una base sin usuarios.
-- Todas las cuentas usan la contraseña: Sirm2026*
--   admin@sirm.test | personal1@sirm.test, personal2@sirm.test | cliente01@sirm.test ... cliente15@sirm.test
-- Las fechas son relativas al día en que se ejecuta. cliente15 acumula 3 inasistencias (CP-20).
SET client_encoding = 'UTF8';

BEGIN;

INSERT INTO usuarios (nombre, correo, telefono, contrasena_hash, rol)
SELECT d.nombre, d.correo, d.telefono, '$2b$10$jIh1uIurKgaVOoKHOhtZhO8si4dpjzVyAmhQOtDPBlN9hH9jjCROa', d.rol
FROM (VALUES
    ('Andrea Molina',    'admin@sirm.test',     '0990000001', 'administrador'),
    ('Diego Paredes',    'personal1@sirm.test', '0990000002', 'personal'),
    ('Lucía Andrade',    'personal2@sirm.test', '0990000003', 'personal'),
    ('Ana Pérez',        'cliente01@sirm.test', '0991000001', 'cliente'),
    ('Bruno Salazar',    'cliente02@sirm.test', '0991000002', 'cliente'),
    ('Carla Núñez',      'cliente03@sirm.test', '0991000003', 'cliente'),
    ('Daniel Ortiz',     'cliente04@sirm.test', '0991000004', 'cliente'),
    ('Elena Vaca',       'cliente05@sirm.test', '0991000005', 'cliente'),
    ('Fernando Ríos',    'cliente06@sirm.test', '0991000006', 'cliente'),
    ('Gabriela Torres',  'cliente07@sirm.test', '0991000007', 'cliente'),
    ('Hugo Benítez',     'cliente08@sirm.test', '0991000008', 'cliente'),
    ('Inés Cárdenas',    'cliente09@sirm.test', '0991000009', 'cliente'),
    ('Javier Espín',     'cliente10@sirm.test', '0991000010', 'cliente'),
    ('Karina López',     'cliente11@sirm.test', '0991000011', 'cliente'),
    ('Luis Muñoz',       'cliente12@sirm.test', '0991000012', 'cliente'),
    ('María Quishpe',    'cliente13@sirm.test', '0991000013', 'cliente'),
    ('Nicolás Reyes',    'cliente14@sirm.test', '0991000014', 'cliente'),
    ('Olga Suárez',      'cliente15@sirm.test', '0991000015', 'cliente')
) AS d (nombre, correo, telefono, rol);

-- Historial: 3 reservas por día de las últimas 4 semanas y de hoy.
-- Se insertan directamente porque las rutinas no aceptan fechas pasadas.
DO $$
DECLARE
    v_hoy     date := fn_ahora_local()::date;
    v_fecha   date;
    v_cliente usuarios%ROWTYPE;
    v_id      bigint;
    v_estados text[] := ARRAY['completada', 'completada', 'cancelada', 'completada', 'completada', 'no_asistio', 'completada'];
    v_estado  text;
    -- Tres horarios con mesas distintas: nunca se solapan
    v_horas   time[]    := ARRAY['13:00', '18:30', '20:00'];
    v_mesas   integer[] := ARRAY[7, 1, 15];
    v_grupos  integer[] := ARRAY[4, 2, 5];
    n         integer := 0;
BEGIN
    FOR v_fecha IN SELECT generate_series(v_hoy - 28, v_hoy, interval '1 day')::date LOOP
        CONTINUE WHEN extract(dow FROM v_fecha) = 1;   -- lunes cerrado

        FOR i IN 1..3 LOOP
            n := n + 1;
            v_estado := CASE WHEN v_fecha = v_hoy THEN 'confirmada' ELSE v_estados[1 + n % 7] END;
            SELECT * INTO v_cliente FROM usuarios
            WHERE correo = 'cliente' || lpad((1 + n % 14)::text, 2, '0') || '@sirm.test';

            INSERT INTO reservas (codigo, usuario_id, nombre_contacto, telefono_contacto, mesa_id, fecha,
                                  hora_inicio, hora_fin, numero_personas, estado, origen)
            SELECT fn_generar_codigo_reserva(v_fecha), v_cliente.id, v_cliente.nombre, v_cliente.telefono, m.id, v_fecha,
                   v_horas[i], v_horas[i] + interval '90 minutes', v_grupos[i], v_estado, 'cliente'
            FROM mesas m WHERE m.numero = v_mesas[i]
            RETURNING id INTO v_id;

            INSERT INTO auditoria (reserva_id, usuario_id, accion, valor_nuevo)
            VALUES (v_id, v_cliente.id, 'reserva_creada', jsonb_build_object('estado', v_estado));
        END LOOP;
    END LOOP;
END;
$$;

-- cliente15 recibe 3 inasistencias del historial
UPDATE reservas r
SET usuario_id = u.id, nombre_contacto = u.nombre, telefono_contacto = u.telefono
FROM usuarios u
WHERE u.correo = 'cliente15@sirm.test'
  AND r.id IN (SELECT id FROM reservas WHERE estado = 'no_asistio' ORDER BY id LIMIT 3);

-- Próximas: 2 por día durante dos semanas, con las mismas rutinas que usan las APIs.
-- Una de cada cuatro la registra el personal, para un cliente sin cuenta.
DO $$
DECLARE
    v_personal bigint := (SELECT id FROM usuarios WHERE correo = 'personal1@sirm.test');
    v_fecha    date;
    v_hora     time;
BEGIN
    FOR n IN 1..26 LOOP
        v_fecha := fn_ahora_local()::date + (n + 1) / 2;
        CONTINUE WHEN extract(dow FROM v_fecha) = 1;
        v_hora := CASE WHEN n % 2 = 0 THEN '13:00' ELSE '19:00' END;

        IF n % 4 = 0 THEN
            PERFORM sp_crear_reserva_personal(v_personal, NULL, 'Cliente telefónico ' || n, '0987654321',
                                              v_fecha, v_hora, 3);
        ELSE
            PERFORM sp_crear_reserva_cliente(
                (SELECT id FROM usuarios WHERE correo = 'cliente' || lpad((1 + n % 14)::text, 2, '0') || '@sirm.test'),
                v_fecha, v_hora, 1 + n % 6);
        END IF;
    END LOOP;
END;
$$;

COMMIT;
