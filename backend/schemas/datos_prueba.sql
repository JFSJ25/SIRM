-- Datos ficticios para pruebas y demo (BD-08). Aplicar después de schema.sql, en una base sin usuarios.
-- Todas las cuentas usan la contraseña: Sirm2026*
--   admin@sirm.test | personal1@sirm.test, personal2@sirm.test | cliente01@sirm.test ... cliente15@sirm.test
-- Las fechas son relativas al día en que se ejecuta. cliente15 acumula 3 inasistencias (CP-20).
SET client_encoding = 'UTF8';

BEGIN;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM usuarios) THEN
        RAISE EXCEPTION 'La base ya tiene usuarios: datos_prueba.sql solo se aplica en una base sin datos.';
    END IF;
END;
$$;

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

-- Historial: se inserta directamente porque las rutinas no aceptan fechas pasadas
DO $$
DECLARE
    v_hoy      date := fn_ahora_local()::date;
    v_zona     text := fn_config('zona_horaria') #>> '{}';
    v_personal bigint := (SELECT id FROM usuarios WHERE correo = 'personal1@sirm.test');
    v_horas    time[] := ARRAY['12:30', '13:00', '14:30', '18:30', '19:00', '20:00']::time[];
    v_grupos   integer[] := ARRAY[2, 4, 3, 6, 2, 8, 5, 4, 1, 2, 7];
    v_estados  text[] := ARRAY['completada', 'completada', 'completada', 'cancelada', 'completada', 'no_asistio', 'completada'];
    v_fecha    date;
    v_hora     time;
    v_fin      time;
    v_personas integer;
    v_estado   text;
    v_cliente  usuarios%ROWTYPE;
    v_mesa     bigint;
    v_id       bigint;
    v_creada   timestamptz;
    n          integer := 0;
    v_faltas   integer := 0;
BEGIN
    FOR v_fecha IN
        SELECT g::date FROM generate_series(v_hoy - 28, v_hoy - 1, interval '1 day') g
        JOIN horarios_atencion h ON h.dia_semana = extract(dow FROM g) AND h.hora_apertura IS NOT NULL
        ORDER BY 1
    LOOP
        FOR i IN 1..3 LOOP
            n := n + 1;
            v_hora := v_horas[1 + (n * 2 + i) % 6];
            v_personas := v_grupos[1 + n % 11];
            v_estado := v_estados[1 + n % 7];
            v_fin := v_hora + fn_duracion_reserva(v_personas);
            v_cliente := NULL;

            -- Una de cada cinco es telefónica, de un cliente sin cuenta
            IF n % 5 <> 0 THEN
                SELECT u.* INTO v_cliente FROM usuarios u
                WHERE u.correo = format('cliente%s@sirm.test', lpad((1 + n % 14)::text, 2, '0'));
            END IF;
            IF i = 1 AND v_faltas < 3 THEN
                SELECT u.* INTO v_cliente FROM usuarios u WHERE u.correo = 'cliente15@sirm.test';
                v_estado := 'no_asistio';
                v_faltas := v_faltas + 1;
            END IF;

            SELECT l.mesa_id INTO v_mesa FROM fn_mesas_libres(v_fecha, v_hora, v_fin, v_personas) l
            ORDER BY l.capacidad, l.numero LIMIT 1;
            CONTINUE WHEN v_mesa IS NULL;

            v_creada := (v_fecha - 3 + v_hora) AT TIME ZONE v_zona;
            INSERT INTO reservas (codigo, usuario_id, nombre_contacto, telefono_contacto, mesa_id, fecha, hora_inicio,
                                  hora_fin, numero_personas, estado, origen, creada_en, actualizada_en)
            VALUES (fn_generar_codigo_reserva(v_fecha), v_cliente.id,
                    coalesce(v_cliente.nombre, 'Cliente telefónico ' || n),
                    coalesce(v_cliente.telefono, '0987' || lpad(n::text, 6, '0')),
                    v_mesa, v_fecha, v_hora, v_fin, v_personas, v_estado,
                    CASE WHEN v_cliente.id IS NULL THEN 'telefono' ELSE 'cliente' END, v_creada, v_creada)
            RETURNING id INTO v_id;

            INSERT INTO auditoria (reserva_id, usuario_id, accion, valor_anterior, valor_nuevo, fecha_hora) VALUES
                (v_id, coalesce(v_cliente.id, v_personal), 'reserva_creada', NULL,
                 jsonb_build_object('estado', 'confirmada'), v_creada),
                (v_id, v_personal,
                 CASE WHEN v_estado = 'cancelada' THEN 'reserva_cancelada' ELSE 'estado_reserva_actualizado' END,
                 jsonb_build_object('estado', 'confirmada'),
                 jsonb_strip_nulls(jsonb_build_object('estado', v_estado,
                     'motivo', CASE WHEN v_estado = 'cancelada' THEN 'El cliente llamó para cancelar' END)),
                 CASE WHEN v_estado = 'cancelada' THEN v_creada + interval '1 day'
                      ELSE (v_fecha + v_hora + interval '20 minutes') AT TIME ZONE v_zona END);
        END LOOP;
    END LOOP;
END;
$$;

-- Próximas: se crean con las mismas rutinas que usan las APIs. Dos por cliente como máximo
DO $$
DECLARE
    v_hoy      date := fn_ahora_local()::date;
    v_personal bigint := (SELECT id FROM usuarios WHERE correo = 'personal2@sirm.test');
    v_grupos   integer[] := ARRAY[2, 4, 6, 3, 8, 2, 5];
    v_cliente  bigint;
    v_fecha    date;
    v_hora     time;
    v_personas integer;
    v_libres   json;
    v_reserva  json;
BEGIN
    FOR n IN 0..27 LOOP
        v_fecha := v_hoy + n / 2;
        v_personas := v_grupos[1 + n % 7];
        v_libres := fn_horarios_disponibles(v_fecha, v_personas) -> 'horarios';
        CONTINUE WHEN json_array_length(v_libres) = 0;
        v_hora := (v_libres -> ((n * 5) % json_array_length(v_libres)) ->> 'hora')::time;

        IF n % 4 = 3 THEN
            v_reserva := sp_crear_reserva_personal(v_personal, NULL, 'Cliente sin cuenta ' || n,
                '0986' || lpad(n::text, 6, '0'), v_fecha, v_hora, v_personas, NULL, NULL,
                CASE WHEN n % 8 = 3 THEN 'telefono' ELSE 'presencial' END);
            IF n % 8 = 7 THEN
                PERFORM sp_actualizar_estado_reserva(v_personal, v_reserva ->> 'codigo', 'confirmada');
            END IF;
        ELSE
            SELECT u.id INTO v_cliente FROM usuarios u
            WHERE u.correo = format('cliente%s@sirm.test', lpad((1 + n % 14)::text, 2, '0'));
            PERFORM sp_crear_reserva_cliente(v_cliente, v_fecha, v_hora, v_personas, NULL,
                CASE WHEN n % 6 = 0 THEN 'Celebración de cumpleaños' END);
        END IF;
    END LOOP;
END;
$$;

COMMIT;
