# Modelo de datos (E-07)

Base PostgreSQL `sirm`, compartida por `api-web` y `api-mobile`. La fuente es [`schema.sql`](../backend/schemas/schema.sql): si este documento y ese archivo no coinciden, vale `schema.sql`.

La base tiene 11 tablas, 3 vistas, 36 funciones (4 son de triggers), 2 procedimientos y 4 triggers.

## Diagrama entidad-relación

```mermaid
erDiagram
    zonas ||--o{ mesas : "contiene"
    mesas ||--o{ reservas : "se asigna a"
    mesas |o--o{ bloqueos : "se bloquea en"
    usuarios |o--o{ reservas : "reserva"
    usuarios |o--o{ bloqueos : "crea"
    usuarios |o--o{ notificaciones : "recibe"
    usuarios |o--o{ auditoria : "actúa en"
    reservas |o--o{ notificaciones : "genera"
    reservas ||--o{ auditoria : "registra"

    zonas {
        bigint id PK
        varchar nombre UK
        boolean activa
    }
    mesas {
        bigint id PK
        smallint numero UK
        smallint capacidad
        bigint zona_id FK
        boolean activa
    }
    usuarios {
        bigint id PK
        varchar nombre
        varchar correo UK
        varchar telefono
        text contrasena_hash
        varchar rol
        varchar estado
        timestamptz creado_en
        smallint intentos_fallidos
        timestamptz bloqueado_hasta
    }
    reservas {
        bigint id PK
        varchar codigo UK
        bigint usuario_id FK
        varchar nombre_contacto
        varchar telefono_contacto
        bigint mesa_id FK
        bigint zona_preferida_id FK
        date fecha
        time hora_inicio
        time hora_fin
        tsrange periodo
        smallint numero_personas
        varchar estado
        varchar observaciones
        varchar origen
        timestamptz creada_en
        timestamptz actualizada_en
    }
    bloqueos {
        bigint id PK
        bigint mesa_id FK
        date fecha_inicio
        date fecha_fin
        time hora_inicio
        time hora_fin
        varchar motivo
        bigint creado_por FK
        timestamptz creado_en
    }
    notificaciones {
        bigint id PK
        bigint usuario_id FK
        bigint reserva_id FK
        varchar canal
        varchar destinatario
        varchar asunto
        text contenido
        varchar estado
        smallint intentos
        timestamptz proximo_intento_en
        timestamptz enviada_en
        timestamptz leida_en
        timestamptz creada_en
    }
    auditoria {
        bigint id PK
        bigint reserva_id FK
        bigint usuario_id FK
        varchar accion
        jsonb valor_anterior
        jsonb valor_nuevo
        timestamptz fecha_hora
    }
    horarios_atencion {
        smallint dia_semana PK
        time hora_apertura
        time hora_cierre
    }
    turnos_ingreso {
        bigint id PK
        varchar nombre
        time hora_inicio
        time ultimo_ingreso
        smallint personas_min
        smallint personas_max
        boolean activo
    }
    configuracion {
        varchar clave PK
        jsonb valor
        text descripcion
        timestamptz actualizado_en
        numeric minimo
        numeric maximo
    }
    fechas_cerradas {
        date fecha PK
        varchar motivo
    }
```

Las cuatro últimas tablas no tienen llaves foráneas: guardan las reglas del restaurante, y las rutinas las consultan al calcular la disponibilidad.

## Diccionario de datos

**Sí** en *Nulo* significa que la columna admite quedar vacía. Los `id` son `IDENTITY`: los genera la base.

### `zonas`: ambientes del restaurante
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `nombre` | varchar(60) | No | Único: Interior o Terraza |
| `activa` | boolean | No | Si no está activa, sus mesas no se ofrecen. Por defecto, `true` |

### `mesas`: las 18 mesas del local
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `numero` | smallint | No | Número visible de la mesa. Único y mayor que 0 |
| `capacidad` | smallint | No | De 1 a 10 personas |
| `zona_id` | bigint | No | Zona de la mesa → `zonas` |
| `activa` | boolean | No | Una mesa inactiva no recibe reservas (RF-43) |

La pareja `(id, zona_id)` también es única. La necesita la llave compuesta de `reservas` (RN-22).

### `usuarios`: clientes, personal y administrador
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `nombre` | varchar(120) | No | Nombre completo |
| `correo` | varchar(254) | No | Único sin distinguir mayúsculas (RF-02) |
| `telefono` | varchar(30) | Sí | Queda vacío al eliminar la cuenta |
| `contrasena_hash` | text | No | Hash bcrypt; nunca la contraseña (RNF-01) |
| `rol` | varchar(20) | No | `cliente`, `personal` o `administrador` |
| `estado` | varchar(20) | No | `activo` o `inactivo` |
| `creado_en` | timestamptz | No | Fecha de registro |
| `intentos_fallidos` | smallint | No | Contraseñas incorrectas seguidas (RNF-41) |
| `bloqueado_hasta` | timestamptz | Sí | Fin de la pausa del ingreso |

Una cuenta eliminada no se borra: se anonimiza, y sus reservas se conservan sin identificar a nadie (RF-07).

### `reservas`: tabla central
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `codigo` | varchar(30) | No | Único, `RES-AAAAMMDD-NNNN` (RN-19) |
| `usuario_id` | bigint | Sí | Cliente con cuenta → `usuarios`. Vacío si reservó sin cuenta (RF-32) |
| `nombre_contacto` | varchar(120) | No | Nombre de quien reserva |
| `telefono_contacto` | varchar(30) | No | Teléfono de quien reserva |
| `mesa_id` | bigint | No | Mesa asignada → `mesas` |
| `zona_preferida_id` | bigint | Sí | Zona que eligió el cliente. Vacío = sin preferencia |
| `fecha` | date | No | Día de la reserva |
| `hora_inicio`, `hora_fin` | time | No | El fin lo calcula el sistema según el grupo (RN-07) |
| `periodo` | tsrange | Sí | Columna generada: desde el inicio hasta el fin. La usa la restricción contra solapamientos |
| `numero_personas` | smallint | No | De 1 a 10 (RN-10) |
| `estado` | varchar(20) | No | `pendiente`, `confirmada`, `completada`, `no_asistio` o `cancelada` |
| `observaciones` | varchar(200) | Sí | Nota del cliente (RN-23) |
| `origen` | varchar(20) | No | `cliente`, `telefono` o `presencial` |
| `creada_en` | timestamptz | No | Fecha de creación |
| `actualizada_en` | timestamptz | No | La mantiene un trigger |

El motivo de una cancelación no está aquí, sino en `auditoria.valor_nuevo`.

### `bloqueos`: mesas o restaurante fuera de servicio por un tiempo
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `mesa_id` | bigint | Sí | Mesa bloqueada → `mesas`. Vacío = todo el restaurante |
| `fecha_inicio`, `fecha_fin` | date | No | Rango de fechas |
| `hora_inicio`, `hora_fin` | time | Sí | Las dos o ninguna. Sin horas = día completo |
| `motivo` | varchar(200) | No | Razón del bloqueo |
| `creado_por` | bigint | Sí | Administrador que lo creó → `usuarios` |
| `creado_en` | timestamptz | No | Fecha de creación |

### `notificaciones`: avisos en la aplicación y correos simulados
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `usuario_id` | bigint | Sí | Destinatario → `usuarios`. Obligatorio si el canal es `in_app` |
| `reserva_id` | bigint | Sí | Reserva relacionada → `reservas` |
| `canal` | varchar(20) | No | `in_app` o `correo` |
| `destinatario` | varchar(254) | Sí | Dirección, solo en los correos |
| `asunto` | varchar(200) | No | Título |
| `contenido` | text | No | Texto del aviso |
| `estado` | varchar(20) | No | `pendiente`, `enviando`, `enviada` o `fallida` |
| `intentos` | smallint | No | Veces que se intentó (RF-30) |
| `proximo_intento_en` | timestamptz | Sí | Cuándo reintentar un correo fallido |
| `enviada_en` | timestamptz | Sí | Fecha de envío |
| `leida_en` | timestamptz | Sí | Cuándo lo leyó el cliente (RF-26) |
| `creada_en` | timestamptz | No | Fecha de creación |

El correo con la contraseña temporal (RF-59) no pasa por esta tabla, para que la contraseña no quede legible en la base.

### `auditoria`: historial de cada acción sobre una reserva
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `reserva_id` | bigint | No | Reserva afectada → `reservas` |
| `usuario_id` | bigint | Sí | Quién lo hizo → `usuarios` |
| `accion` | varchar(60) | No | `reserva_creada`, `reserva_modificada`, `reserva_cancelada`, `estado_reserva_actualizado` o `mesa_reasignada` |
| `valor_anterior`, `valor_nuevo` | jsonb | Sí | Datos antes y después, sin nombre ni teléfono |
| `fecha_hora` | timestamptz | No | Cuándo ocurrió |

Solo admite registros nuevos (RN-21).

### `horarios_atencion`: apertura y cierre por día
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `dia_semana` | smallint | No | Llave primaria: 0 = domingo … 6 = sábado |
| `hora_apertura`, `hora_cierre` | time | Sí | Las dos o ninguna. Sin horas = cerrado |

### `turnos_ingreso`: a qué horas se reciben reservas
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | bigint | No | Llave primaria |
| `nombre` | varchar(60) | No | Almuerzo, Cena o Cena grupos |
| `hora_inicio`, `ultimo_ingreso` | time | No | Primera y última hora para reservar |
| `personas_min`, `personas_max` | smallint | No | Tamaño de grupo que acepta el turno |
| `activo` | boolean | No | Por defecto, `true` |

### `configuracion`: parámetros del sistema
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `clave` | varchar(100) | No | Llave primaria |
| `valor` | jsonb | No | Valor con su tipo |
| `descripcion` | text | Sí | Texto que ve el administrador |
| `actualizado_en` | timestamptz | No | La mantiene un trigger |
| `minimo`, `maximo` | numeric | Sí | Rango permitido. Sin rango no se edita desde la web |

| Clave | Valor inicial | Rango |
|---|---|---|
| `anticipacion_minima_horas` | 2 | 0 a 72 |
| `anticipacion_maxima_dias` | 30 | 1 a 365 |
| `intervalo_horarios_minutos` | 30 | 15 a 120 |
| `duracion_reserva_hasta_6_minutos` | 90 | 30 a 240 |
| `duracion_reserva_mas_de_6_minutos` | 120 | 30 a 240 |
| `limite_cambios_cliente_horas` | 2 | 0 a 72 |
| `maximo_personas_reserva` | 10 | 1 a 10 |
| `maximo_reservas_activas_cliente` | 3 | 1 a 20 |
| `maximo_caracteres_observaciones` | 200 | 1 a 200 |
| `tolerancia_llegada_minutos` | 15 | 0 a 120 |
| `recordatorio_horas_antes` | 24 | 0 a 168 |
| `alerta_inasistencias_cantidad` | 3 | 1 a 20 |
| `alerta_inasistencias_periodo_dias` | 90 | 1 a 365 |
| `correo_maximo_intentos` | 3 | 1 a 10 |
| `correo_minutos_entre_intentos` | 5 | 1 a 120 |
| `ingreso_maximo_intentos` | 10 | 1 a 100 |
| `ingreso_minutos_espera` | 15 | 1 a 1440 |
| `zona_horaria` | America/Guayaquil | No se edita desde la web |

### `fechas_cerradas`: feriados y cierres de día completo
| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| `fecha` | date | No | Llave primaria |
| `motivo` | varchar(200) | Sí | Razón del cierre |

## Qué pasa al borrar una fila

| Relación | Regla | Por qué |
|---|---|---|
| `mesas`, `bloqueos` y `reservas` hacia `zonas` o `mesas` | `RESTRICT` | No se borra una mesa con reservas (RF-44) |
| `auditoria` → `reservas` | `RESTRICT` | Una reserva con historial no se borra |
| `reservas`, `bloqueos`, `notificaciones` y `auditoria` → `usuarios` | `SET NULL` | El registro se conserva sin la persona |
| `notificaciones` → `reservas` | `SET NULL` | El aviso se conserva |

## Defensas contra datos inválidos

| Defensa | Qué impide |
|---|---|
| `reservas_mesa_sin_solapamiento` (`EXCLUDE USING gist`, extensión `btree_gist`) | Dos reservas activas en la misma mesa a la misma hora, aunque lleguen a la vez por las dos APIs (RN-01) |
| Llave compuesta `(mesa_id, zona_preferida_id)` → `mesas (id, zona_id)` | Una mesa de una zona distinta a la pedida (RN-22) |
| `configuracion_valor_en_rango` y los demás `CHECK` | Valores fuera de rango, estados que no existen y horas al revés |
| Trigger `reservas_validar_capacidad` | Una mesa más chica que el grupo (RN-02) |
| Trigger `auditoria_solo_insercion` | Modificar o borrar la auditoría (RN-21) |

## Índices

Además de los que crean las llaves y los valores únicos:

| Índice | Para qué |
|---|---|
| `usuarios_correo_lower_unique` (`lower(correo)`) | Correo único sin distinguir mayúsculas |
| `reservas_fecha_estado_idx` (`fecha, estado`) | Reservas del día |
| `reservas_usuario_fecha_idx` (`usuario_id, fecha DESC`) | "Mis reservas" |
| `notificaciones_usuario_estado_idx` (`usuario_id, estado, creada_en DESC`) | Avisos de un cliente |
| `auditoria_reserva_fecha_idx` (`reserva_id, fecha_hora DESC`) | Historial de una reserva |

El uso de los dos índices de `reservas` está medido en [mediciones.md](mediciones.md).

## Vistas

| Vista | Contenido |
|---|---|
| `v_reservas_detalle` | Cada reserva con su número de mesa y su zona |
| `v_resumen_diario` | Cifras de hoy: reservas activas, personas, pendientes y mesas (RF-40) |
| `v_auditoria_detalle` | Auditoría con el nombre de quien actuó y la hora del restaurante (RF-58) |

## Rutinas

Las reglas se cumplen aquí, no en las APIs. Cuando una regla no se cumple, la rutina lanza un error con un mensaje para el usuario y el código de la regla en `DETAIL`.

**Las que cambian reservas, mesas o cuentas**

| Rutina | Tipo | Qué hace |
|---|---|---|
| `sp_crear_reserva_cliente` | Función | Crea una reserva Confirmada y sus avisos |
| `sp_crear_reserva_personal` | Función | Crea una reserva Pendiente, con o sin cuenta |
| `sp_modificar_reserva` | Función | Revisa la disponibilidad y cambia la reserva; si falla, queda como estaba |
| `sp_cancelar_reserva` | Función | Cancela: con plazo para el cliente y con motivo para el personal |
| `sp_actualizar_estado_reserva` | Función | Confirmar, llegada, inasistencia y correcciones |
| `sp_reasignar_mesa` | Función | Cambia la mesa |
| `sp_editar_mesa` | Procedimiento | Edita una mesa sin dejar reservas que ya no caben |
| `sp_eliminar_cuenta` | Procedimiento | Anonimiza la cuenta de un cliente |
| `fn_registrar_ingreso` | Función | Cuenta las contraseñas incorrectas y pausa el ingreso (RNF-41) |
| `fn_encolar_recordatorios` | Función | Deja pendientes los recordatorios por correo (RF-29) |

Las `sp_` que devuelven la reserva son funciones y se llaman con `SELECT`. Las dos que no devuelven nada son procedimientos y se llaman con `CALL`.

**Las que consultan**

| Rutina | Qué devuelve |
|---|---|
| `fn_horarios_disponibles` | Horas con mesa libre, por zona (RF-08 a RF-12) |
| `fn_mesas_libres` | Mesas libres en un intervalo, de menor a mayor capacidad |
| `fn_listar_reservas` | Reservas con filtros (RF-39) |
| `fn_reservas_usuario` | Próximas e historial de un cliente (RF-18) |
| `fn_cuadricula_mesas` | Cada mesa y franja del día (RF-41) |
| `fn_alertas_inasistencia` | Clientes con varias inasistencias (RF-38) |
| `fn_reservas_futuras_mesa` | Reservas afectadas por un cierre o bloqueo (RF-45) |
| `fn_reservas_por_reubicar` | Reservas en mesas fuera de servicio (RF-60) |
| `fn_reporte_reservas`, `fn_reporte_ocupacion`, `fn_reporte_cancelaciones` | Reportes (RF-53 a RF-55) |

**Auxiliares, que usan las anteriores**

| Rutina | Qué hace |
|---|---|
| `fn_config` | Lee un parámetro de `configuracion` |
| `fn_ahora_local` | Fecha y hora del restaurante |
| `fn_generar_codigo_reserva` | Siguiente código de una fecha |
| `fn_duracion_reserva` | Duración según el grupo |
| `fn_motivo_no_reservable` | Por qué no se puede reservar en una fecha y hora |
| `fn_validar_cliente_reserva` | Cuenta activa, máximo de reservas y sin dos a la vez |
| `fn_validar_plazo_cliente` | Plazo del cliente para cambiar o cancelar |
| `fn_crear_reserva_interna` | Parte común de las dos rutinas que crean reservas |
| `fn_rol_actor` | Rol de quien actúa, leído de la base |
| `fn_buscar_reserva` | Busca por código; para un cliente, la ajena no existe |
| `fn_reserva_json` | Reserva en JSON |
| `fn_auditar_reserva` | Escribe en `auditoria` |
| `fn_notificar_reserva` | Escribe en `notificaciones` |

## Triggers

| Trigger | Tabla | Función | Qué hace |
|---|---|---|---|
| `reservas_marcar_actualizacion` | `reservas` | `fn_marcar_actualizacion` | Pone la fecha de `actualizada_en` |
| `configuracion_marcar_actualizacion` | `configuracion` | `fn_marcar_configuracion` | Pone la fecha de `actualizado_en` |
| `auditoria_solo_insercion` | `auditoria` | `fn_proteger_auditoria` | Rechaza `UPDATE` y `DELETE` |
| `reservas_validar_capacidad` | `reservas` | `fn_validar_capacidad_mesa` | Rechaza una mesa más chica que el grupo |
