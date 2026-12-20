# Casos de uso y estados (E-06)

Resumen de quién hace qué en SIRM. El detalle de cada requisito (RF) y de cada regla (RN) está en [alcance_v4.md](../alcance_v4.md), secciones 6 y 7.

## Actores

| Actor | Dónde trabaja | Qué hace |
|---|---|---|
| **Visitante** | Web y app | Crea una cuenta o ingresa. En la web también ve las páginas del restaurante y puede empezar la búsqueda de mesa |
| **Cliente** | Web y app | Reserva y gestiona sus propias reservas |
| **Personal de sala** | Web | Atiende las reservas del día |
| **Administrador** | Web | Configura el local y las cuentas. También puede atender reservas |
| **Tarea programada** | `api-web` | Cada minuto genera los correos simulados y los recordatorios |

## Visitante y cliente

```mermaid
flowchart LR
    V(["Visitante"])
    C(["Cliente"])
    T(["Tarea programada"])

    subgraph SIRM["SIRM: web y app"]
        CU01["CU-01 Crear una cuenta"]
        CU02["CU-02 Ingresar y salir"]
        CU03["CU-03 Consultar horarios"]
        CU04["CU-04 Reservar una mesa"]
        CU05["CU-05 Ver mis reservas"]
        CU06["CU-06 Modificar una reserva"]
        CU07["CU-07 Cancelar una reserva"]
        CU08["CU-08 Leer las notificaciones"]
        CU09["CU-09 Responder el recordatorio"]
        CU10["CU-10 Gestionar mi perfil"]
        CU11["CU-11 Generar correos y recordatorios"]
    end

    V --- CU01
    V --- CU02
    C --- CU02
    C --- CU03
    C --- CU04
    C --- CU05
    C --- CU06
    C --- CU07
    C --- CU08
    C --- CU09
    C --- CU10
    T --- CU11
    CU04 -. incluye .-> CU03
    CU06 -. incluye .-> CU03
```

| Caso de uso | Requisitos | Reglas principales |
|---|---|---|
| CU-01 Crear una cuenta | RF-01, RF-02 | Correo único; contraseña de 12 a 72 caracteres que no sea predecible |
| CU-02 Ingresar y salir | RF-03, RF-04 | Pausa tras 10 contraseñas incorrectas (RNF-41); la app solo acepta clientes |
| CU-03 Consultar horarios | RF-08 a RF-13 | Horario, turnos, duración y mesas libres (RN-03 a RN-07, RN-17) |
| CU-04 Reservar una mesa | RF-14 a RF-17, RF-22 a RF-25, RF-27 | Mesa más pequeña en la que cabe el grupo; máximo 3 reservas activas (RN-11) |
| CU-05 Ver mis reservas | RF-18, RF-19 | Solo las propias (RN-16) |
| CU-06 Modificar una reserva | RF-20, RF-24, RF-25, RF-28 | Hasta 2 horas antes; si falla, la original no cambia (RN-08, RN-20) |
| CU-07 Cancelar una reserva | RF-21, RF-24, RF-25, RF-28 | Hasta 2 horas antes (RN-08) |
| CU-08 Leer las notificaciones | RF-26 | Solo las propias |
| CU-09 Responder el recordatorio | RF-29 | Desde el enlace del correo, siempre en la web |
| CU-10 Gestionar mi perfil | RF-05 a RF-07 | Para eliminar la cuenta no puede haber reservas próximas |
| CU-11 Generar correos y recordatorios | RF-27 a RF-30 | Un correo fallido no afecta la reserva |

## Personal de sala y administrador

El administrador hereda todos los casos de uso del personal.

```mermaid
flowchart LR
    P(["Personal de sala"])
    A(["Administrador"])

    subgraph Sala["Atender la sala"]
        CU12["CU-12 Ver las reservas y el resumen del día"]
        CU13["CU-13 Registrar una reserva"]
        CU14["CU-14 Confirmar, registrar llegada o inasistencia"]
        CU15["CU-15 Modificar o cancelar una reserva"]
        CU16["CU-16 Cambiar de mesa"]
        CU17["CU-17 Atender avisos"]
        CU18["CU-18 Ver las mesas por hora"]
    end

    subgraph Local["Administrar el local"]
        CU19["CU-19 Gestionar mesas"]
        CU20["CU-20 Definir horarios, turnos y reglas"]
        CU21["CU-21 Cerrar fechas y bloquear mesas"]
        CU22["CU-22 Gestionar cuentas"]
        CU23["CU-23 Restablecer una contraseña"]
        CU24["CU-24 Ver y exportar reportes"]
        CU25["CU-25 Consultar la auditoría"]
    end

    A -. es también .-> P
    P --- CU12
    P --- CU13
    P --- CU14
    P --- CU15
    P --- CU16
    P --- CU17
    P --- CU18
    A --- CU19
    A --- CU20
    A --- CU21
    A --- CU22
    A --- CU23
    A --- CU24
    A --- CU25
    CU17 -. puede llevar a .-> CU16
```

| Caso de uso | Requisitos | Reglas principales |
|---|---|---|
| CU-12 Ver las reservas y el resumen del día | RF-31, RF-39, RF-40 | — |
| CU-13 Registrar una reserva | RF-32 | Nace Pendiente; con cuenta o con nombre y teléfono |
| CU-14 Confirmar, registrar llegada o inasistencia | RF-33, RF-35, RF-36 | Tolerancia de 15 minutos (RN-13); la llegada, el mismo día (RN-18) |
| CU-15 Modificar o cancelar una reserva | RF-34 | Sin el plazo de 2 horas; cancelar exige motivo (RN-09) |
| CU-16 Cambiar de mesa | RF-37 | Capacidad, zona y horario |
| CU-17 Atender avisos | RF-38, RF-60 | Inasistencias (RN-14) y mesas fuera de servicio (RN-26) |
| CU-18 Ver las mesas por hora | RF-41 | — |
| CU-19 Gestionar mesas | RF-42 a RF-45 | Una mesa con reservas no se elimina |
| CU-20 Definir horarios, turnos y reglas | RF-46 a RF-48 | Cada parámetro tiene su rango |
| CU-21 Cerrar fechas y bloquear mesas | RF-45, RF-49, RF-50 | Avisa las reservas afectadas antes de guardar |
| CU-22 Gestionar cuentas | RF-51, RF-52 | Personal y clientes; nunca la de un administrador |
| CU-23 Restablecer una contraseña | RF-59 | Temporal al azar, enviada por correo simulado |
| CU-24 Ver y exportar reportes | RF-53 a RF-56 | — |
| CU-25 Consultar la auditoría | RF-57, RF-58 | No se puede modificar (RN-21) |

## Caso principal: CU-04 Reservar una mesa

| | |
|---|---|
| **Actor** | Cliente |
| **Condición previa** | Tiene una cuenta activa. En la web puede buscar antes de ingresar |
| **Resultado** | Reserva Confirmada, con código y mesa, un aviso en la aplicación y un correo simulado |

**Flujo normal**
1. El cliente elige personas, día y ambiente, y pide ver los horarios.
2. El sistema muestra las horas con al menos una mesa libre.
3. El cliente elige una hora.
4. El sistema muestra el resumen y permite escribir una nota.
5. El cliente confirma.
6. El sistema vuelve a revisar las reglas, asigna la mesa más pequeña en la que cabe el grupo y guarda la reserva.
7. El sistema muestra la confirmación con el código.

**Flujos alternativos**
- **2a. No hay horarios en ese ambiente:** el sistema dice si hay en el otro. Solo cambia si el cliente lo elige (RF-11).
- **2b. El restaurante no atiende ese día o el grupo pasa de 10:** el sistema muestra el motivo.
- **6a. Otra persona tomó la última mesa:** la reserva no se crea y el cliente elige otra hora (RN-01).
- **6b. El cliente ya tiene 3 reservas activas, o una a esa hora:** el sistema lo indica y no crea la reserva (RN-11, RN-25).

## Estados de una reserva

```mermaid
stateDiagram-v2
    state "No asistió" as NoAsistio
    [*] --> Confirmada: la crea el cliente
    [*] --> Pendiente: la registra el personal
    Pendiente --> Confirmada: el personal o el cliente confirma
    Pendiente --> Cancelada
    Pendiente --> NoAsistio: pasó la tolerancia
    Confirmada --> Completada: el cliente llegó
    Confirmada --> Cancelada
    Confirmada --> NoAsistio: pasó la tolerancia
    Completada --> Confirmada: corrección
    Completada --> NoAsistio: corrección
    NoAsistio --> Completada: corrección, llegó tarde
    Cancelada --> [*]
```

- **Activa** quiere decir Pendiente o Confirmada.
- Solo Cancelada es definitiva. Las correcciones las hace el personal y quedan en la auditoría.
- El cliente confirma una reserva Pendiente desde el enlace del recordatorio (RF-29).
- Las transiciones las controla `sp_actualizar_estado_reserva` (sección 7.1 del alcance).
