# Documento de Alcance del Proyecto
## Sistema de Reserva de Mesas para un Restaurante — SIRM (aplicación web y aplicación móvil)

| Campo | Detalle |
|---|---|
| **Tipo de proyecto** | Académico: proyecto evolutivo de semestre. Segundo parcial: especificación, diseño e implementación. |
| **Versión del documento** | 4.22 (reemplaza a la v2.0 y al contexto v3.0) |
| **Estado** | Vigente para la implementación |
| **Materia / Curso** | Ingeniería de Software I, Quinto Semestre, Paralelo B |
| **Periodo académico** | 2026-2 |
| **Caso simulado** | "Hermos Restobar" (ficticio) |
| **Equipo** | Equipo 5, Atlas Corp. |
| **Integrantes** | Alex André Granda Rodríguez, Juan Fernando Sánchez Jumbo, William David Miranda Condemaita, Jaime Alberto García Troya y Joel Sebastián Santana Chuqui (roles en la sección 15.4) |
| **Docente** | PhD Jimmy Rolando Molina Ríos |
| **Documento de referencia** | *Plan de Ingeniería y Organización del Proyecto* (Word). Los cambios de la sección 1.4 deben reflejarse también en el Plan. |

> **Regla para quien implemente (personas o IA):** esta versión es la única vigente. No se asumen funcionalidades de versiones anteriores. Todo lo que no esté en la sección 6 está fuera del alcance.

---

## 1. Introducción

### 1.1 Propósito
Definir de forma verificable **qué se construye y qué no**, **cómo se organiza técnicamente** (base de datos, dos APIs, web y móvil) y **en qué orden se implementa**. Sirve como fuente única para el equipo y como contexto para Claude Code.

### 1.2 Descripción general
Sistema de reservas de mesas para **un único restaurante**. Lo forman:

- Una **aplicación web** (Angular + Bootstrap) para los tres roles: cliente, personal de sala y administrador.
- Una **aplicación móvil Android** (Ionic + Angular, con Capacitor) **solo para clientes**.
- **Dos APIs independientes** en Node.js + Express: `api-web` para la web y `api-mobile` para la app.
- **Una sola base de datos PostgreSQL**, donde viven las reglas de negocio (funciones y procedimientos). Ambas APIs las invocan, por lo que web y móvil aplican exactamente las mismas reglas sin compartir API.

### 1.3 Problema que resuelve
Las reservas por llamada y WhatsApp, anotadas en libreta u hoja de cálculo, provocan dobles reservas, falta de control de aforo, ausencia de confirmaciones y recordatorios, y falta de trazabilidad. El sistema centraliza la información y aplica reglas automáticas para evitarlo.

### 1.4 Cambios respecto a versiones anteriores

| ID | Cambio | Antes | Ahora (v4) |
|---|---|---|---|
| C-01 | **APIs separadas** | Una API compartida por web y móvil | `api-web` y `api-mobile` independientes, misma base de datos |
| C-02 | **Reglas en la base de datos** | Lógica en el servidor | Reglas críticas en funciones y procedimientos de PostgreSQL; las APIs solo validan formato, autentican y llaman a las rutinas |
| C-03 | **Tamaño máximo de grupo** | El personal registraba de 11 a 20 uniendo mesas | Máximo 10 personas en cualquier canal; nunca se unen mesas |
| C-04 | **Mesas por reserva** | Tabla `ReservaMesa` | Columna `mesa_id` en `reservas` (una reserva = una mesa) |
| C-05 | **Notificaciones** | Correo + push | Correo + centro de notificaciones dentro de la app (web y móvil). Sin push |
| C-06 | **Recuperación de contraseña** | Incluida | El usuario no la recupera solo; el administrador restablece la contraseña de una cuenta a una temporal, que llega por correo simulado (RF-59) |
| C-07 | **Inasistencia automática** | El sistema marcaba "No asistió" | La marca el personal al vencer la tolerancia |
| C-08 | **Estado libre/ocupada de la mesa** | Marcado manual | Eliminado; la ocupación se deduce de las reservas |
| C-09 | **Volumen de prueba** | 90 reservas/día, 30 usuarios concurrentes | ~100 reservas semilla, 10 usuarios concurrentes simulados |
| C-10 | **Tecnología móvil** | Por definir | Ionic + Angular + Capacitor (Android) |
| C-11 | **Estilo de backend** | Libre | Estilo del proyecto de referencia `backend-HR` (sección 13) |
| C-12 | **Rutas de la API** | En inglés (`/api/reservations`) | En español (`/api/reservas`), como el proyecto de referencia |

---

## 2. Objetivos

### 2.1 Objetivo general
Diseñar, implementar y probar una aplicación web y una aplicación móvil para la gestión de reservas de mesas de un restaurante, que cubran el ciclo completo de una reserva y garanticen que no existan reservas duplicadas ni inválidas.

### 2.2 Objetivos específicos

| ID | Objetivo |
|---|---|
| OE-01 | Completar la base de datos PostgreSQL con sus restricciones, rutinas de negocio, datos semilla y pruebas. |
| OE-02 | Implementar `api-web` y `api-mobile` con la arquitectura por capas del proyecto de referencia. |
| OE-03 | Implementar registro y autenticación con tres roles (cliente, personal, administrador). |
| OE-04 | Implementar la consulta de disponibilidad por zona y el ciclo de vida de la reserva (crear, modificar, cancelar, confirmar, completar, no asistió). |
| OE-05 | Implementar el centro de notificaciones en web y móvil y el envío **simulado** de correos. |
| OE-06 | Implementar el panel del personal y la administración del local. |
| OE-07 | Garantizar que no existan solapamientos ni capacidades insuficientes, incluso con solicitudes simultáneas desde las dos APIs. |
| OE-08 | Implementar reportes, auditoría y control de acceso por rol. |
| OE-09 | Verificar el sistema con pruebas alineadas a ISO/IEC 9126 y documentar los resultados. |
| OE-10 | Presentar una demo funcional (web y móvil) con su documentación técnica y de usuario. |

---

## 3. Contexto del negocio simulado

Un único restaurante, un solo local. Todos los valores son **configurables** (tabla `configuracion`, `horarios_atencion`, `turnos_ingreso`), nunca constantes en el código.

| Parámetro | Valor de referencia | Dónde se guarda |
|---|---|---|
| Mesas | 18: 6 de 2, 8 de 4, 3 de 6 y 1 de 10 (aforo 72) | `mesas` |
| Zonas | Interior (mesas 1–10) y Terraza (mesas 11–18) | `zonas` |
| Atención | Martes a domingo, 12:00–22:00. Lunes cerrado | `horarios_atencion` |
| Turnos de ingreso | Almuerzo 12:00–15:30 (1–10 personas); Cena 18:00–20:30 (1–6); Cena grupos 18:00–20:00 (7–10) | `turnos_ingreso` |
| Intervalo de horarios ofrecidos | 30 min | `configuracion` |
| Duración | 90 min (hasta 6 personas), 120 min (7 a 10) | `configuracion` |
| Anticipación | Mínima 2 h, máxima 30 días | `configuracion` |
| Límite para que el cliente modifique o cancele | Hasta 2 h antes | `configuracion` |
| Tolerancia de llegada | 15 min | `configuracion` |
| Máximo de personas por reserva | 10 (todos los canales) | `configuracion` |
| Reservas activas por cliente | Máximo 3 | `configuracion` |
| Observaciones | Máximo 200 caracteres | `configuracion` y columna |
| Recordatorio | 24 h antes (configurable para demostrarlo en minutos) | `configuracion` |
| Alerta de inasistencias | 3 en 90 días | `configuracion` |
| Correos simulados | Hasta 3 intentos, uno cada 5 min | `configuracion` |
| Zona horaria | America/Guayaquil | `configuracion` *(nueva clave)* |
| Contraseña al restablecer una cuenta | Temporal al azar de 16 caracteres, distinta cada vez (RF-59) | La genera `api-web` |
| Límite de contraseñas incorrectas | 10 seguidas pausan el ingreso 15 min (RNF-41) | `configuracion` |
| Volumen de prueba | ~100 reservas semilla; 10 usuarios concurrentes simulados | Script semilla |
| Idioma | Español. Sin pagos ni moneda | — |

---

## 4. Actores y permisos

| Actor | Plataforma | API | Autenticación |
|---|---|---|---|
| **Cliente** | Web y app móvil | `api-web` y `api-mobile` | Registro e inicio de sesión con correo y contraseña |
| **Personal de sala** | Web (PC o tablet; consulta desde el navegador del móvil) | `api-web` | Cuenta creada por el administrador |
| **Administrador** | Web | `api-web` | Cuenta creada en la semilla |
| **Visitante** | Web y app | Ambas | Solo ve el inicio, se registra o inicia sesión |

| Operación | Cliente | Personal | Administrador |
|---|---|---|---|
| Consultar disponibilidad | Sí | Sí | Sí |
| Crear, modificar y cancelar sus reservas | Sí (con límite de 2 h) | — | — |
| Ver todas las reservas del día | No | Sí | Sí |
| Registrar, modificar o cancelar reservas de otros | No | Sí (sin límite de tiempo; cancelar exige motivo) | Sí |
| Marcar llegada, inasistencia y reasignar mesa | No | Sí | Sí |
| Configurar mesas, horarios, turnos, bloqueos y parámetros | No | No | Sí |
| Gestionar cuentas del personal; desactivar clientes | No | No | Sí |
| Reportes y auditoría | No | No | Sí |
| Datos personales | Solo los suyos | Solo los necesarios para atender | Todos |

---

## 5. Arquitectura

```
 ┌───────────────────────┐          ┌────────────────────────┐
 │  frontend/web         │          │  frontend/mobile       │
 │  (Angular+Bootstrap)  │          │  (Ionic+Angular+Cap.)  │
 │  cliente, personal,   │          │  solo cliente          │
 │  administrador        │          │                        │
 └──────────┬────────────┘          └───────────┬────────────┘
            │ HTTP/JSON + JWT                   │ HTTP/JSON + JWT
 ┌──────────▼────────────┐          ┌───────────▼────────────┐
 │  backend/api-web      │          │  backend/api-mobile    │
 │  (:3000)              │          │  (:3001)               │
 │  routes → controllers │          │  routes → controllers  │
 │  → services →         │          │  → services →          │
 │  repositories         │          │  repositories          │
 │  + correos simulados  │          │                        │
 └──────────┬────────────┘          └───────────┬────────────┘
            │  pg (consultas parametrizadas)    │
            └──────────────┬────────────────────┘
                 ┌─────────▼──────────┐
                 │  PostgreSQL (sirm) │
                 │  tablas + reglas   │
                 │  (funciones, proc.)│
                 └────────────────────┘
```

**Principios**

1. **Las reglas de negocio viven en PostgreSQL.** Solapamientos, capacidad, horarios, turnos, anticipación, límites por cliente, plazos de cancelación, transiciones de estado, generación del código y auditoría se aplican en funciones y procedimientos. Así web y móvil se comportan igual aunque no compartan API (RNF-23).
2. **Las APIs son delgadas.** Autentican (JWT), verifican el rol y la propiedad del recurso, validan el formato de la entrada, llaman a la rutina correspondiente y traducen los errores a respuestas HTTP.
3. **La restricción de exclusión es la última defensa.** Aunque las rutinas validen, la tabla `reservas` rechaza cualquier solapamiento en la misma mesa (RN-01).
4. **Una sola tarea de correos.** Las rutinas encolan las notificaciones en la tabla `notificaciones`. Solo `api-web` ejecuta la tarea programada que procesa los correos y genera recordatorios, para que no se dupliquen. Los correos **no se envían de verdad**: se simulan (sección 6.4).

**Estructura del proyecto (`SIRM/`)**

Se trabaja directamente sobre el proyecto recuperado.

```
SIRM/
├── CLAUDE.md                     Guía para Claude Code
├── alcance_v4.md                 Este documento (único contexto, junto a CLAUDE.md)
├── README.md                     Instalación y ejecución de todo
├── .github/workflows/pruebas.yml Integración continua: base de pruebas y pruebas de backend en cada push (RNF-20)
├── docs/                         Casos de uso, arquitectura, modelo de datos, wireframes, revisiones de la web y de la app,
│                                 mediciones, respaldo, manual de usuario, guion de la demo, guion de pruebas
│                                 con personas y trazabilidad ISO/IEC 9126. Desde la 4.21: SRS, historias de
│                                 usuario, diseño y UML, pruebas, gestión de cambios, matriz integral y
│                                 guion de sustentación (sección 18)
├── frontend/
│   ├── web/                      Angular + Bootstrap (frontend recuperado); 3 roles
│   └── mobile/                   Ionic + Angular + Capacitor (Android); solo cliente
└── backend/
    ├── schemas/                  Base de datos, compartida por las dos APIs
    │   ├── schema.sql            Base COMPLETA y actual (siempre al día)
    │   ├── migraciones/          001_descripcion.sql, 002_...
    │   ├── datos_prueba.sql      Usuarios y reservas de prueba
    │   └── pruebas/              Pruebas de reglas de negocio (node:test), incluida concurrencia
    ├── api-web/                  Express, puerto 3000 (src/, test/, .env.example, package.json)
    └── api-mobile/               Express, puerto 3001 (src/, test/, .env.example, package.json)
```

- Cada aplicación (`api-web`, `api-mobile`, `web`, `mobile`) tiene su propio `package.json` y **no comparten código** entre sí. Lo único compartido es la base de datos.
- `backend/schemas/` no pertenece a ninguna API: es la única fuente del esquema. Ninguna API crea migraciones dentro de su carpeta.
- La app móvil puede copiar modelos y lógica del flujo de reserva de la web y adaptarlos a componentes Ionic, pero no los importa.

**Base de datos y migraciones**
- La base ya existe. Ningún cambio se hace a mano en la base sin dejar rastro.
- Todo cambio (tabla, columna, restricción, rutina, dato de configuración) se hace así:
  1. Se crea `backend/schemas/migraciones/NNN_descripcion.sql` (número correlativo de tres dígitos, idempotente cuando sea posible: `IF NOT EXISTS`, `CREATE OR REPLACE`).
  2. Se aplica a la base.
  3. Se actualiza `backend/schemas/schema.sql` para que, ejecutado en una base vacía, produzca exactamente la base actual (extensiones, tablas, índices, restricciones, vistas, funciones, procedimientos, configuración base y permisos).
  4. Migración y `schema.sql` van en el mismo commit.
- El proyecto **no se despliega a producción**: no hace falta herramienta de migraciones ni tabla de control de versiones; las migraciones se aplican en pgAdmin o con `psql`.

---

## 6. Alcance: lo que SÍ se va a hacer

**Prioridad (MoSCoW):** **M** = Debe, **S** = Debería, **C** = Podría.
**Plataforma:** *Web* = aplicación web vía `api-web`; *Móvil* = app vía `api-mobile`.

### 6.1 M1. Cuentas y autenticación

| ID | Requisito | Prior. | Plataforma |
|---|---|---|---|
| RF-01 | El visitante se registra con nombre, correo, teléfono y contraseña. La contraseña tiene de 12 a 72 caracteres, sin obligar a mezclar mayúsculas, números o símbolos; el máximo se cuenta en bytes UTF-8 (72, el límite de bcrypt). Se rechazan las muy conocidas y las predecibles: sin contar el nombre del restaurante, del sistema o sus dominios, los datos de la persona, los años, las secuencias y las repeticiones, deben quedar al menos 12 caracteres. | M | Web y Móvil |
| RF-02 | El sistema rechaza un correo ya registrado (sin distinguir mayúsculas). | M | Web y Móvil |
| RF-03 | El usuario inicia y cierra sesión. | M | Web y Móvil |
| RF-04 | El acceso a pantallas y operaciones se restringe por rol; la API móvil solo acepta clientes. | M | Web y Móvil |
| RF-05 | El cliente ve y edita su perfil (nombre y teléfono). | S | Web y Móvil |
| RF-06 | El cliente cambia su contraseña estando autenticado. La nueva cumple la misma regla que en RF-01. | C | Web y Móvil |
| RF-07 | El cliente elimina su cuenta: debe cancelar antes sus reservas futuras; sus datos se anonimizan y el historial se conserva sin identificarlo. | C | Web y Móvil |

### 6.2 M2. Consulta de disponibilidad

| ID | Requisito | Prior. | Plataforma |
|---|---|---|---|
| RF-08 | El cliente indica fecha, número de personas (1–10) y zona (interior, terraza o sin preferencia) y obtiene los horarios disponibles. | M | Web y Móvil |
| RF-09 | La disponibilidad considera horario, turnos (según tamaño del grupo), duración, capacidad, zona, mesas activas, reservas activas, fechas cerradas y bloqueos (`fn_horarios_disponibles`). | M | Web y Móvil |
| RF-10 | Los horarios se ofrecen cada 30 minutos. | M | Web y Móvil |
| RF-11 | Si no hay disponibilidad en la zona pedida, el sistema indica si la otra zona tiene horarios, sin cambiar de zona sin aceptación del cliente. | S | Web y Móvil |
| RF-12 | No se ofrecen fechas pasadas, días cerrados, fechas bloqueadas, horas fuera de turno ni fechas fuera de la ventana de anticipación. | M | Web y Móvil |
| RF-13 | Si el grupo supera 10 personas, se informa el máximo y se indica contactar al restaurante. | M | Web y Móvil |

### 6.3 M3. Reservas del cliente

| ID | Requisito | Prior. | Plataforma |
|---|---|---|---|
| RF-14 | El cliente crea una reserva con fecha, hora, personas, zona (opcional) y observaciones (opcional, ≤ 200). | M | Web y Móvil |
| RF-15 | Se asigna automáticamente la mesa activa de **menor capacidad suficiente** en la zona pedida. | M | Web y Móvil |
| RF-16 | La reserva nace **Confirmada** y recibe un código único (`RES-AAAAMMDD-NNNN`). | M | Web y Móvil |
| RF-17 | Se muestra una pantalla de confirmación con el resumen. | M | Web y Móvil |
| RF-18 | El cliente ve sus reservas próximas y su historial con el estado. | M | Web y Móvil |
| RF-19 | El cliente consulta el detalle de una reserva. | M | Web y Móvil |
| RF-20 | El cliente modifica fecha, hora, personas o zona de una reserva futura, sujeto a disponibilidad y al plazo de 2 h; si falla, la original queda intacta. | M | Web y Móvil |
| RF-21 | El cliente cancela una reserva futura hasta 2 h antes. | M | Web y Móvil |
| RF-22 | Un cliente no puede tener dos reservas activas solapadas. | S | Web y Móvil |
| RF-23 | Un cliente tiene como máximo 3 reservas activas. | M | Web y Móvil |

### 6.4 M4. Notificaciones

**Correos simulados.** No se usa ningún servidor SMTP ni cuenta externa (ni Mailtrap ni Ethereal). "Enviar" un correo significa: guardarlo como archivo `.html` en `backend/api-web/correos-simulados/` (carpeta ignorada por Git) con destinatario, asunto, contenido y enlaces, escribir una línea en la consola y marcar la notificación como `enviada` en la tabla `notificaciones`. Así se demuestran el contenido, el recordatorio y su enlace sin configurar nada. El canal principal para el usuario es el centro de notificaciones in-app.

- La tarea de `api-web` se ejecuta cada minuto. Si un correo falla, queda `fallida` y se reintenta según `configuracion`; al llegar al máximo de intentos se abandona.
- Si una reserva cambia de fecha u hora, recibe un recordatorio nuevo.
- El enlace abre la página pública `/recordatorio` de la web. Abrirla no cambia nada: el cliente pulsa "Confirmar asistencia" o "Cancelar reserva". El token vence a la hora de la reserva y no sirve para iniciar sesión.

| ID | Requisito | Prior. | Plataforma |
|---|---|---|---|
| RF-24 | Al crear, modificar o cancelar, se muestra un mensaje de confirmación en pantalla. | M | Web y Móvil |
| RF-25 | Cada evento de reserva (creación, modificación, cancelación, cambio de estado) genera una notificación **in-app** para el cliente con cuenta. | M | Web y Móvil |
| RF-26 | El cliente ve su centro de notificaciones y las marca como leídas. | M | Web y Móvil |
| RF-27 | Se genera un correo simulado de confirmación al crear la reserva. | S | Correo (simulado) |
| RF-28 | Se genera un correo simulado cuando la reserva se modifica o cancela (por el cliente o por el restaurante). | S | Correo (simulado) |
| RF-29 | Se genera un recordatorio por correo simulado 24 h antes, con enlace para confirmar asistencia o cancelar (respetando el plazo de 2 h). Confirmar pasa una reserva Pendiente a Confirmada. | S | Correo |
| RF-30 | Cada envío se registra (canal, destinatario, estado, intentos). Un fallo no afecta la reserva y se reintenta. | S | — |

### 6.5 M5. Panel del personal de sala (solo web)

| ID | Requisito | Prior. |
|---|---|---|
| RF-31 | El personal ve las reservas del día ordenadas por hora y por mesa. | M |
| RF-32 | El personal registra una reserva telefónica o presencial (hasta 10 personas) para un cliente con cuenta o solo con nombre y teléfono. Nace **Pendiente**. También exige 2 h de anticipación: no sirve para quien llega sin reserva para ese momento. | M |
| RF-33 | El personal confirma una reserva Pendiente. | M |
| RF-34 | El personal modifica o cancela cualquier reserva sin límite de tiempo; cancelar exige motivo. | M |
| RF-35 | El personal registra la llegada (pasa a **Completada**). | M |
| RF-36 | El personal marca **No asistió** una vez vencida la tolerancia y puede corregir un estado marcado por error (queda en auditoría). | M |
| RF-37 | El personal reasigna una reserva a otra mesa que cumpla capacidad, zona y horario. | S |
| RF-38 | Se muestra una alerta cuando un cliente acumula 3 inasistencias en 90 días. | S |
| RF-39 | Listado de reservas con filtros por fecha, estado, zona y cliente. | M |
| RF-40 | Resumen de ocupación del día (reservas, personas esperadas, mesas reservadas). | S |
| RF-41 | Vista de mesas por franja horaria (cuadrícula). | C |
| RF-60 | Mostrar un aviso con las reservas activas cuya mesa quedó fuera de servicio (desactivada o bloqueada) o cuya fecha se cerró, con el motivo y si hay otra mesa libre, hasta que se resuelvan. | S |

### 6.6 M6. Administración del local (solo web)

| ID | Requisito | Prior. |
|---|---|---|
| RF-42 | Crear, editar y listar mesas (número, capacidad, zona). | M |
| RF-43 | Activar o desactivar mesas; una mesa inactiva no recibe reservas. | M |
| RF-44 | Impedir eliminar una mesa con reservas (solo desactivarla). | M |
| RF-45 | Advertir cuántas reservas futuras se ven afectadas al desactivar o bloquear una mesa. | S |
| RF-46 | Definir el horario de atención por día de la semana. | M |
| RF-47 | Gestionar los turnos de ingreso (horas y rango de personas). | S |
| RF-48 | Editar los parámetros de la sección 3. | S |
| RF-49 | Registrar fechas cerradas (feriados, cierres). | S |
| RF-50 | Bloquear una mesa o todo el restaurante por un rango de fechas (y opcionalmente horas), con motivo. | S |
| RF-51 | Crear, editar y desactivar cuentas del personal. | S |
| RF-52 | Desactivar y reactivar la cuenta de un cliente. | C |
| RF-59 | Restablecer la contraseña de un cliente o del personal a una temporal al azar, distinta cada vez, para quien la olvidó. Le llega a la persona por correo simulado; el administrador también la ve una sola vez y puede copiarla. Nunca la de un administrador ni la de una cuenta eliminada. | S |

### 6.7 M7. Reportes (solo web)

| ID | Requisito | Prior. |
|---|---|---|
| RF-53 | Reservas por día y por semana. | S |
| RF-54 | Porcentaje de ocupación por franja horaria y horas pico. | S |
| RF-55 | Cancelaciones e inasistencias de un periodo. | S |
| RF-56 | Exportar reportes en CSV. | C |

### 6.8 M8. Seguridad y auditoría

| ID | Requisito | Prior. | Plataforma |
|---|---|---|---|
| RF-57 | Toda acción sobre una reserva se registra en `auditoria` (actor, acción, valor anterior y nuevo, fecha y hora), incluido el motivo de cancelación. | M | Web y Móvil |
| RF-58 | El administrador consulta la auditoría filtrando por reserva, usuario y fecha. | S | Web |

### 6.9 Contenido informativo

Páginas estáticas, sin endpoint, tabla ni regla de negocio. El horario y las reglas que publican coinciden con `horarios_atencion` y `configuracion`.

| ID | Requisito | Prior. | Plataforma |
|---|---|---|---|
| RF-61 | El visitante o el cliente consulta páginas informativas del restaurante: el menú con precios de referencia, los eventos y el restaurante; en la web, además, contacto, políticas y preguntas frecuentes. No permiten pedir, pagar ni editar la carta. | C | Web y Móvil |

---

## 7. Reglas de negocio

| ID | Regla | Se aplica en |
|---|---|---|
| RN-01 | Una mesa no tiene dos reservas activas con intervalos solapados, aun con solicitudes simultáneas desde cualquiera de las dos APIs. | Restricción `reservas_mesa_sin_solapamiento` + rutinas |
| RN-02 | La capacidad de la mesa asignada es ≥ número de personas. | `fn_crear_reserva_interna`; trigger `reservas_validar_capacidad` |
| RN-03 | Solo se reserva dentro del horario de atención y del turno que corresponde al tamaño del grupo. | `fn_horarios_disponibles` |
| RN-04 | La reserva termina dentro del horario: inicio + duración ≤ cierre. | `fn_horarios_disponibles` |
| RN-05 | Anticipación mínima 2 h y máxima 30 días, para todos los roles. Modificar sin cambiar fecha ni hora no exige anticipación. | Rutinas de creación y modificación |
| RN-06 | Horarios ofrecidos cada 30 min. | `fn_horarios_disponibles` |
| RN-07 | Duración 90 min (≤ 6 personas) o 120 min (7–10); la define el sistema. | Rutinas |
| RN-08 | El cliente modifica o cancela hasta 2 h antes; después, solo el personal o el administrador. | Rutinas de modificación y cancelación |
| RN-09 | El personal y el administrador modifican o cancelan en cualquier momento; cancelar exige motivo. | Rutinas del personal |
| RN-10 | Máximo 10 personas por reserva en cualquier canal; cada reserva ocupa exactamente una mesa. | `CHECK` en tabla + rutinas |
| RN-11 | Máximo 3 reservas activas por cliente, en cualquier canal. Solo cuentan las que todavía no terminaron. | `fn_validar_cliente_reserva` |
| RN-12 | Las reservas Canceladas o No asistió liberan la mesa. Una Completada la ocupa hasta su hora de fin. | Restricción de exclusión (activas) + `fn_mesas_libres` (activas y completadas) |
| RN-13 | "No asistió" solo se marca al vencer la tolerancia de 15 min. | `sp_actualizar_estado_reserva` |
| RN-14 | 3 inasistencias en 90 días generan una alerta; desactivar al cliente es decisión manual. | `fn_alertas_inasistencia` |
| RN-15 | Estados: Pendiente, Confirmada, Cancelada, Completada, No asistió. Activa = Pendiente o Confirmada. | `CHECK` + rutinas |
| RN-16 | El cliente solo ve y gestiona sus reservas; el personal ve lo necesario; el administrador todo. | APIs (propiedad y rol) |
| RN-17 | Mesas inactivas o bloqueadas, días cerrados y fechas cerradas o bloqueadas no admiten reservas. | `fn_horarios_disponibles` + creación |
| RN-18 | La llegada se registra el mismo día de la reserva. | `sp_actualizar_estado_reserva` |
| RN-19 | Código único legible `RES-AAAAMMDD-NNNN`. | `fn_generar_codigo_reserva` |
| RN-20 | Al modificar se revalida la disponibilidad; si falla, la original queda intacta (transacción). | `sp_modificar_reserva` |
| RN-21 | Toda acción sobre una reserva se audita. La auditoría no se modifica ni se elimina. | Todas las rutinas que cambian reservas; trigger `auditoria_solo_insercion` |
| RN-22 | Si se elige zona, solo se asignan mesas de esa zona. | FK `(mesa_id, zona_preferida_id)` + rutinas |
| RN-23 | Observaciones de máximo 200 caracteres. | Columna `varchar(200)` |
| RN-24 | Las reservas de clientes sin cuenta usan nombre y teléfono y no reciben correo ni notificación in-app. | Rutinas de notificación |
| RN-25 | Un cliente no tiene dos reservas activas solapadas. | `fn_validar_cliente_reserva` |
| RN-26 | Una reserva activa sin terminar cuya mesa está inactiva o bloqueada en su horario, o cuya fecha está cerrada, se avisa al personal y al administrador hasta que se cambie de mesa, se modifique o se cancele (o la mesa o la fecha vuelvan a estar disponibles). No se mueve ni se cancela sola. | `fn_reservas_por_reubicar` |

### 7.1 Estados de una reserva

| Estado | Origen | Transiciones permitidas |
|---|---|---|
| **Pendiente** | Registrada por el personal | → Confirmada, → Cancelada, → No asistió |
| **Confirmada** | Creada por el cliente, o Pendiente confirmada | → Completada, → Cancelada, → No asistió |
| **Completada** | El cliente llegó | Final (el personal puede corregir a Confirmada o No asistió, con auditoría) |
| **No asistió** | Vencida la tolerancia | Final (corregible a Completada si llega tarde) |
| **Cancelada** | Cliente, personal o administrador | Final |

```
Cliente (web/móvil) ─► Confirmada ──┬──► Completada
                           ▲        ├──► No asistió
Personal ─► Pendiente ─────┘        └──► Cancelada
               └──► Cancelada / No asistió
```

---

## 8. Alcance: lo que NO se va a hacer

| ID | Exclusión | Justificación |
|---|---|---|
| NA-01 | Pagos, depósitos o anticipos | Requiere pasarelas y seguridad fuera del alcance académico |
| NA-02 | SMS, WhatsApp, notificaciones push y **envío real de correos** (SMTP, Mailtrap, Ethereal u otro proveedor) | Proveedores externos; los correos se simulan |
| NA-03 | Recuperación de contraseña por correo a pedido del propio usuario | Eliminada en v3; la restablece el administrador (RF-59) |
| NA-04 | Verificación del correo al registrarse | Solo se valida formato y unicidad |
| NA-05 | Inicio de sesión con redes sociales | Integración externa |
| NA-06 | Reserva hecha por un cliente sin cuenta | El personal sí registra clientes sin cuenta (RF-32) |
| NA-07 | Grupos de más de 10 personas y unión de mesas (manual o automática) | Se atienden fuera del sistema |
| NA-08 | Marcado automático de "No asistió" | Lo hace el personal (RF-36) |
| NA-09 | Estado libre/ocupada de mesa marcado a mano | Se deduce de las reservas |
| NA-10 | Gestión de la carta (crear o editar platos y precios desde el sistema), pedidos, comandas, facturación y POS | Otro sistema. No incluye las páginas informativas estáticas de RF-61, que son contenido sin lógica de negocio |
| NA-11 | Múltiples sucursales | Complejidad sin valor académico proporcional |
| NA-12 | Lista de espera | Requiere reasignación automática |
| NA-13 | Plano visual interactivo del salón | No esencial |
| NA-14 | Selección de mesa específica por el cliente | La asignación es automática |
| NA-15 | Duración elegida por el cliente | La define el sistema |
| NA-16 | Reservas recurrentes, fidelización, cupones, reseñas | Fuera del dominio |
| NA-17 | Analítica avanzada y predicciones | Solo los reportes de M7 |
| NA-18 | Bloqueo automático de clientes | Solo alerta; la desactivación es manual |
| NA-19 | Integración con calendarios, mapas o redes sociales | Integración externa |
| NA-20 | Multi-idioma y multi-moneda | Solo español, sin pagos |
| NA-21 | Chat o chatbot | Fuera del dominio |
| NA-22 | Nómina, turnos laborales o inventario | Solo cuentas del personal |
| NA-23 | Permisos granulares por usuario | Tres roles fijos |
| NA-24 | App móvil para personal o administrador | Usan la web |
| NA-25 | API única compartida entre web y móvil | Decisión C-01 |
| NA-26 | iOS y publicación en tiendas | Android en emulador o instalación directa (APK) |
| NA-27 | Modo offline / PWA | No esencial |
| NA-28 | Alta disponibilidad, balanceo, escalabilidad horizontal | Servicios gratuitos |
| NA-29 | Seguridad avanzada (pentesting, WAF, 2FA, PCI-DSS) | Solo las medidas de la sección 9 |
| NA-30 | Certificación formal LOPDP | Se aplican sus principios básicos |
| NA-31 | Pruebas de carga masivas | Prueba ligera con 10 usuarios |
| NA-32 | Despliegue continuo (CD) | La integración continua sí se incluye |
| NA-33 | Accesibilidad certificada WCAG AA; navegadores antiguos | Buenas prácticas básicas y navegadores recientes |
| NA-34 | ORM | Se usa `pg` con consultas parametrizadas, como el proyecto de referencia |

### 8.1 Zonas grises

| Situación | Decisión |
|---|---|
| ¿Reservar para el mismo día? | Sí, con 2 h de anticipación |
| ¿Grupo de 11 o más? | No se acepta en ningún canal; se informa el máximo |
| ¿El administrador confirma las reservas del cliente? | No: nacen Confirmadas. Solo las del personal nacen Pendientes |
| ¿Se elimina físicamente una reserva? | No; queda Cancelada |
| ¿Cliente que llama sin cuenta? | El personal lo registra con nombre y teléfono |
| ¿Reservar a nombre de otra persona? | Sí, mediante observaciones; la reserva pertenece a la cuenta |
| ¿Dónde se guarda el motivo de cancelación? | En `auditoria.valor_nuevo` (no hay columna en `reservas`) |
| ¿Se valida el teléfono? | Solo el formato |
| ¿Cliente que reserva desde la web y luego la ve en el móvil? | Sí: misma base de datos |

---

## 9. Requisitos no funcionales (ISO/IEC 9126)

La calidad se define con el modelo de ISO/IEC 9126-1: 6 características y sus 27 subcaracterísticas. Cada subcaracterística tiene **al menos un requisito** y **una forma simple de verificarlo**. Es un proyecto académico: se usan pruebas que ya existen, revisiones con lista de chequeo y una prueba corta con usuarios, sin herramientas especiales.

> La ISO/IEC 9126 fue reemplazada por la ISO/IEC 25010 (2011). Se usa la 9126 porque la pide la materia; sus características tienen equivalente directo en la 25010.

### 9.1 Calidad interna y externa (ISO/IEC 9126-1)

| ID | Característica | Subcaracterística | Requisito | Verificación | Prior. |
|---|---|---|---|---|---|
| RNF-25 | Funcionalidad | Idoneidad | Todos los RF de prioridad M están implementados y cada uno tiene al menos una prueba o un paso del guion de demo que lo verifica. | Matriz RF → prueba en `docs/trazabilidad_iso9126.md` | M |
| RNF-03 | Funcionalidad | Exactitud | Validación en el cliente (formularios) y en el servidor (API y BD). | Pruebas de API con datos inválidos (400) | M |
| RNF-07 | Funcionalidad | Exactitud | **Cero reservas solapadas** en pruebas, incluidos intentos simultáneos desde las dos APIs. | CP-03, CP-13 | M |
| RNF-26 | Funcionalidad | Interoperabilidad | Las apps solo se comunican con su API por HTTP/JSON según el contrato de la sección 11; fechas en formato ISO 8601 (`AAAA-MM-DD`, `HH:MM`). | `test/api-web.http` y pruebas de API | M |
| RNF-01 | Funcionalidad | Seguridad | Contraseñas con bcrypt (hash con sal). Las nuevas son largas y no predecibles (RF-01); la web y la API validan la misma regla, también al crear o editar al personal (RF-51). Los patrones predecibles los revisan solo las APIs. Nunca se truncan: más de 72 bytes se rechaza al crearlas y al ingresar. Referencia: ISO/IEC 27001 y 27002:2022, controles 5.17, 8.5 y 8.24, y NIST SP 800-63B-4, sección 3.1.1.2, salvo el mínimo: 12 en lugar de 15, por comodidad en el teléfono. Las pantallas permiten ver u ocultar lo escrito. | CA-11: consulta a `usuarios`; pruebas de API con contraseñas débiles (400); `contrasenas.test.js` (12 caracteres, 72 y 73 bytes, patrones y datos personales) | M |
| RNF-02 | Funcionalidad | Seguridad | Solo consultas parametrizadas (`$1, $2…`); nunca concatenar SQL. | Revisión de `repositories/` | M |
| RNF-04 | Funcionalidad | Seguridad | Cada endpoint verifica rol y propiedad del recurso; ocultar botones no basta. | CP-15, CP-16, CP-17 | M |
| RNF-05 | Funcionalidad | Seguridad | Los tokens JWT expiran (8 h en web, 7 días en móvil). | Prueba con token vencido (401) | S |
| RNF-41 | Funcionalidad | Seguridad | Tras 10 contraseñas incorrectas seguidas, el ingreso de esa cuenta se pausa 15 min, también con la correcta. Los fallos en la web y en la app se suman. El máximo y la espera están en `configuracion`. Restablecer o asignar otra contraseña quita la pausa. Referencia: NIST SP 800-63B-4, sección 3.2.2. | `ingreso.test.js` y `coexistencia.test.js` | S |
| RNF-06 | Funcionalidad | Seguridad | Cada rol ve solo lo que le corresponde. Las respuestas 500 no exponen detalles internos. | Prueba de error 500 genérico; revisión de respuestas | M |
| RNF-27 | Funcionalidad | Cumplimiento | Datos personales según los principios de la LOPDP: solo los necesarios, acceso por rol, anonimización al eliminar la cuenta (RF-07), sin datos reales. | Lista de chequeo en la matriz | M |
| RNF-08 | Fiabilidad | Madurez | Crear y modificar reservas es atómico (una rutina = una transacción) y la BD tiene la restricción de exclusión. Todas las pruebas automáticas pasan. | `npm test` en `schemas`, `api-web` y `api-mobile` | M |
| RNF-09 | Fiabilidad | Tolerancia a fallos | Un fallo al generar el correo simulado no cancela ni bloquea la reserva. Si la base no responde, la API devuelve un mensaje claro y no se cae. | CP-23; prueba con la base detenida | S |
| RNF-10 | Fiabilidad | Recuperabilidad | Respaldo de la base y procedimiento de restauración documentado y probado una vez. | Registro de la prueba de restauración | M |
| RNF-28 | Fiabilidad | Cumplimiento | La integridad de los datos la garantiza la base (PK, FK, `CHECK`, exclusión), no solo la API. | Revisión de `schema.sql` | M |
| RNF-12 | Usabilidad | Comprensibilidad | Un cliente reserva sin ayuda en menos de 2 min. | Prueba con ≥ 5 usuarios | S |
| RNF-15 | Usabilidad | Comprensibilidad | Mensajes de error claros y en español (los de la BD también). | Revisión de mensajes en las pruebas | M |
| RNF-13 | Usabilidad | Facilidad de aprendizaje | El personal aprende el panel en menos de 30 min. | Prueba con ≥ 3 personas | S |
| RNF-11 | Usabilidad | Operabilidad | Una reserva se completa en máximo 4 pasos desde el inicio de sesión. | Conteo de pasos en web y móvil | M |
| RNF-14 | Usabilidad | Operabilidad | Web responsiva; panel del personal usable en tablet. | Revisión en vista de tablet y celular | M |
| RNF-29 | Usabilidad | Atractividad | Diseño consistente: misma paleta, letra y componentes en toda la web (`styles.css`) y estilo Ionic coherente en la app. Satisfacción media ≥ 4 de 5. | Encuesta de la prueba con usuarios | S |
| RNF-30 | Usabilidad | Cumplimiento | Buenas prácticas básicas de accesibilidad: etiquetas en los campos, contraste legible, uso con teclado. Lighthouse (Accesibilidad) ≥ 80 en las páginas principales. | Lighthouse de Chrome | S |
| RNF-16 | Eficiencia | Comportamiento temporal | Disponibilidad en ≤ 2 s (95 %) con 10 usuarios concurrentes y ~100 reservas. | CP-27 | S |
| RNF-31 | Eficiencia | Utilización de recursos | Cada API usa un pool de máximo 10 conexiones y menos de 200 MB de memoria durante la prueba de CP-27. | Medición durante CP-27 | S |
| RNF-32 | Eficiencia | Cumplimiento | Las búsquedas frecuentes (reservas por fecha y estado, por cliente) usan los índices definidos. | `EXPLAIN` de esas consultas, una vez | C |
| RNF-18 | Mantenibilidad | Analizabilidad | Arquitectura por capas en cada API; reglas de negocio solo en la BD (no se duplican). | Revisión de la estructura | M |
| RNF-17 | Mantenibilidad | Cambiabilidad | Parámetros configurables sin tocar el código. | CA-08: cambiar un parámetro y ver el efecto | M |
| RNF-24 | Mantenibilidad | Cambiabilidad | Control de versiones con Git; un commit por tarea; todo cambio de base por migración. | Historial de Git y `migraciones/` | M |
| RNF-33 | Mantenibilidad | Estabilidad | Un cambio no rompe lo anterior: todas las pruebas automáticas se corren antes de cerrar cada bloque. | Resultado de las pruebas al cierre | M |
| RNF-19 | Mantenibilidad | Facilidad de prueba | Pruebas automáticas de las reglas de negocio (rutinas SQL) y de las APIs. | `npm test` | M |
| RNF-20 | Mantenibilidad | Facilidad de prueba | Integración continua (GitHub Actions) que ejecuta las pruebas en cada push. | Ejecución en GitHub | S |
| RNF-34 | Mantenibilidad | Cumplimiento | El código sigue las convenciones de la sección 13 y de `CLAUDE.md` (capas, nombres, respuestas). | Lista de chequeo en la matriz | M |
| RNF-21 | Portabilidad | Adaptabilidad | Web en Chrome, Firefox y Edge recientes; app en Android 10 o superior. | Prueba en cada navegador y en el emulador | S |
| RNF-22 | Portabilidad | Instalabilidad | README con instalación y ejecución de cada parte, y `.env.example` por API. La base se crea desde cero con `schema.sql`. | Instalación desde cero siguiendo el README | M |
| RNF-23 | Portabilidad | Coexistencia | La web y la app funcionan a la vez sobre la misma base y dan el mismo resultado. | CA-12, CP-13 | M |
| RNF-35 | Portabilidad | Reemplazabilidad | Para el cliente, la app móvil puede reemplazar a la web (y al revés): mismas funciones, misma cuenta y mismos datos. | Reserva creada en una y gestionada en la otra | M |
| RNF-36 | Portabilidad | Cumplimiento | Solo tecnologías estándar y gratuitas: HTTP/JSON, PostgreSQL 14+, Node.js LTS; el README indica las versiones. | Revisión del README | M |

### 9.2 Calidad en uso (ISO/IEC 9126-4)

Se mide con **una sola prueba con usuarios** (guion en `docs/`): al menos 5 clientes y 3 personas en el rol de personal.

| ID | Característica | Métrica | Meta | Prior. |
|---|---|---|---|---|
| RNF-37 | Efectividad | Tareas completadas sin ayuda | ≥ 90 % | S |
| RNF-38 | Productividad | Tiempo por tarea | RNF-12 y RNF-13 | S |
| RNF-39 | Seguridad (de uso) | Errores que dejan datos inválidos (reservas dobles, perdidas o en estado incorrecto) | 0 | S |
| RNF-40 | Satisfacción | Encuesta corta de 1 a 5 al final | Media ≥ 4 | S |

### 9.3 Trazabilidad

`docs/trazabilidad_iso9126.md` relaciona cada fila de 9.1 y 9.2 con su evidencia. Columnas: característica, subcaracterística, RNF, dónde se implementa (archivo o rutina), evidencia (prueba, captura o registro) y estado (**Cumple**, **Parcial** o **Pendiente**). Incluye también la matriz RF → prueba de RNF-25.

- No se marca **Cumple** sin evidencia concreta.
- Lo que requiere personas (pruebas con usuarios, encuesta) queda **Pendiente** hasta que el equipo registre los resultados.
- La matriz se actualiza al cerrar cada bloque.

---

## 10. Base de datos

### 10.1 Estado actual
La base `sirm` ya está creada en PostgreSQL con las tablas `zonas`, `usuarios`, `mesas`, `horarios_atencion`, `turnos_ingreso`, `configuracion`, `fechas_cerradas`, `bloqueos`, `reservas`, `notificaciones` y `auditoria`; los índices principales; la extensión `btree_gist`; la restricción de exclusión contra solapamientos; y los datos de zonas, horarios, turnos, configuración y 18 mesas. La base tenía además 10 rutinas y 3 vistas de la versión anterior, que las migraciones 004 a 013 reemplazaron. El estado vigente es siempre `backend/schemas/schema.sql`.

**Primer paso de F1:** obtener el esquema real con `pg_dump --schema-only --no-owner` (más los datos de configuración), compararlo con este documento y guardarlo como `backend/schemas/schema.sql` inicial. Las correcciones de 10.2 y las rutinas de 10.3 se agregan después como migraciones.

### 10.2 Correcciones necesarias

| ID | Problema | Corrección |
|---|---|---|
| BD-01 | La restricción `EXCLUDE ... mesa_id WITH =` necesita la extensión `btree_gist`. Está instalada en la base, pero la instrucción no quedó en el script. | Incluir `CREATE EXTENSION IF NOT EXISTS btree_gist;` al inicio de `schema.sql` para que funcione en una base vacía. |
| BD-02 | La FK compuesta `(mesa_id, zona_preferida_id) → mesas(id, zona_id)` **no se verifica cuando `zona_preferida_id` es NULL** ("sin preferencia"), así que `mesa_id` podría apuntar a una mesa inexistente. | Agregar también `FOREIGN KEY (mesa_id) REFERENCES mesas(id)`. |
| BD-03 | `actualizada_en` no se actualiza sola. | Trigger `BEFORE UPDATE` en `reservas`. |
| BD-04 | No hay mecanismo para generar el código `RES-AAAAMMDD-NNNN` sin colisiones. | `fn_generar_codigo_reserva(fecha)` con contador por fecha. Las rutinas que cambian reservas se procesan de una en una (`LOCK TABLE reservas`), así que no se repite. |
| BD-05 | `periodo` usa `tsrange` sin zona horaria; las comparaciones con "ahora" pueden fallar si el servidor no está en Ecuador. | Clave `zona_horaria` en `configuracion` y usar `now() AT TIME ZONE` esa zona en todas las rutinas. |
| BD-06 | No hay tabla para el motivo de cancelación. | Guardarlo en `auditoria.valor_nuevo` (decisión: no se cambia la tabla). |
| BD-07 | No hay un script completo y al día de la base. | `backend/schemas/schema.sql` completo + migraciones numeradas (sección 5). |
| BD-08 | No hay usuarios ni reservas de prueba. | `backend/schemas/datos_prueba.sql`: 1 administrador, 2 personal, ~15 clientes y ~100 reservas en distintos estados y fechas. |

### 10.3 Rutinas a implementar (por migraciones)
Las rutinas lanzan errores con `RAISE EXCEPTION` y **mensajes en español listos para mostrar** al usuario; el código de la regla va en `DETAIL` (por ejemplo, `RN-11`).

| Rutina | Tipo | Responsabilidad |
|---|---|---|
| `fn_config(clave)` | Función | Lee un parámetro de `configuracion` con su tipo |
| `fn_ahora_local()` | Función | Fecha y hora actuales en la zona del restaurante |
| `fn_generar_codigo_reserva(fecha)` | Función | Código único legible |
| `fn_horarios_disponibles(fecha, personas, zona_id)` | Función | Una fila por horario y zona disponibles (RN-03 a RN-07, RN-17) |
| `fn_validar_cliente_reserva(usuario_id, …)` | Función | Cliente activo, límite de 3 y sin solapamiento propio |
| `fn_crear_reserva_interna(…)` | Función | Asigna la mesa de menor capacidad suficiente, inserta, audita y devuelve JSON |
| `sp_crear_reserva_cliente(…)` | Procedimiento/función | Crea reserva Confirmada + notificaciones in-app y correo |
| `sp_crear_reserva_personal(…)` | Procedimiento/función | Crea reserva Pendiente (con o sin cuenta) |
| `sp_modificar_reserva(…)` | Procedimiento/función | Revalida y modifica; respeta el plazo si el actor es cliente (RN-08, RN-20) |
| `sp_cancelar_reserva(…)` | Procedimiento/función | Cancela; plazo para clientes, motivo obligatorio para personal |
| `sp_actualizar_estado_reserva(…)` | Procedimiento/función | Confirmar, completar, no asistió y correcciones (RN-13, RN-18) |
| `sp_reasignar_mesa(…)` | Procedimiento/función | Cambia la mesa validando capacidad, zona y horario |
| `sp_eliminar_cuenta(usuario_id)` | Procedimiento | Exige no tener reservas próximas, anonimiza la cuenta y conserva el historial (RF-07) |
| `fn_listar_reservas(filtros)` | Función | Listado para personal y administrador |
| `fn_reservas_usuario(usuario_id)` | Función | Próximas e historial del cliente |
| `fn_alertas_inasistencia()` | Función | Clientes con 3 inasistencias en 90 días |
| `fn_reservas_futuras_mesa(mesa_id, desde, hasta, hora_inicio, hora_fin)` | Función | Para advertir al desactivar, bloquear o cerrar una fecha; el rango es opcional |
| `fn_reservas_por_reubicar()` | Función | Reservas activas en una mesa fuera de servicio o en una fecha cerrada, con el motivo y si hay otra mesa libre (RF-60, RN-26). Se calcula al consultar; no guarda nada |
| `sp_editar_mesa(…)` | Procedimiento | Edita una mesa; no reduce la capacidad si una reserva próxima ya no cabe (RF-42) |
| `fn_cuadricula_mesas(fecha)` | Función | Cada mesa y franja del día: libre, bloqueada o reservada (RF-41) |
| `fn_reporte_*` | Funciones | Reservas por día/semana, ocupación por franja, cancelaciones e inasistencias |
| `fn_encolar_recordatorios()` | Función | Crea los recordatorios pendientes, uno por cada fecha y hora de la reserva (la llama la tarea de `api-web`) |
| `fn_registrar_ingreso(…)` | Función | Cuenta las contraseñas incorrectas seguidas y pausa el ingreso al llegar al máximo; un ingreso correcto lo borra (RNF-41) |
| `v_reservas_detalle`, `v_resumen_diario`, `v_auditoria_detalle` | Vistas | Detalle de reservas, resumen del día y auditoría legible |
| `reservas_marcar_actualizacion`, `configuracion_marcar_actualizacion` | Triggers | Mantienen la fecha de actualización de la fila (BD-03) |
| `auditoria_solo_insercion` | Trigger | Impide modificar o eliminar la auditoría (RN-21) |
| `reservas_validar_capacidad` | Trigger | Última defensa de la capacidad de la mesa, también para cambios hechos a mano (RN-02) |

> Las funciones que modifican datos se implementan como `FUNCTION ... RETURNS json` para poder devolver la reserva creada. `sp_eliminar_cuenta` y `sp_editar_mesa` no devuelven nada, así que son `PROCEDURE` y se llaman con `CALL`. Cada llamada desde la API es una transacción.
>
> Cuando la reserva no existe o es de otro cliente, `DETAIL` es `NO_ENCONTRADA` y la API responde 404. Las funciones auxiliares (duración, validación de fecha y hora, mesas libres, auditoría, notificaciones) están documentadas en `schema.sql`.

---

## 11. Contratos de las APIs

Convenciones comunes: prefijo `/api`, JSON, autenticación con `Authorization: Bearer <token>`, respuestas `{ mensaje, ...datos }` y errores `{ mensaje }` (sección 13). `zona` es el nombre de la zona (`Interior` o `Terraza`); si no se envía, es sin preferencia.

### 11.1 `api-web` (puerto 3000)

| Método | Ruta | Rol | Requisito |
|---|---|---|---|
| POST | `/api/auth/registro` | Público | RF-01, RF-02 |
| POST | `/api/auth/ingresar` | Público | RF-03 |
| GET | `/api/auth/yo` | Autenticado | RF-03 |
| GET / PUT | `/api/perfil` | Cliente | RF-05 |
| PUT | `/api/perfil/contrasena` | Cliente | RF-06 |
| DELETE | `/api/perfil` | Cliente | RF-07 |
| GET | `/api/disponibilidad?fecha&personas&zona` | Autenticado | RF-08 a RF-13 |
| GET | `/api/reservas/mias` | Cliente | RF-18 |
| GET | `/api/reservas/:codigo` | Cliente (propia) | RF-19 |
| POST | `/api/reservas` | Cliente | RF-14 a RF-17 |
| PUT | `/api/reservas/:codigo` | Cliente (propia) | RF-20 |
| PATCH | `/api/reservas/:codigo/cancelar` | Cliente (propia) | RF-21 |
| GET | `/api/notificaciones` | Cliente | RF-26 |
| PATCH | `/api/notificaciones/:id/leida` | Cliente | RF-26 |
| POST | `/api/recordatorios/responder` | Público con token firmado | RF-29 |
| GET | `/api/personal/reservas?fecha&estado&zona&cliente` | Personal, Admin | RF-31, RF-39 |
| GET | `/api/personal/resumen-dia` | Personal, Admin | RF-40 |
| POST | `/api/personal/reservas` | Personal, Admin | RF-32 |
| PUT | `/api/personal/reservas/:codigo` | Personal, Admin | RF-34 |
| PATCH | `/api/personal/reservas/:codigo/estado` | Personal, Admin | RF-33, RF-35, RF-36, cancelación con motivo |
| PATCH | `/api/personal/reservas/:codigo/mesa` | Personal, Admin | RF-37 |
| GET | `/api/personal/alertas-inasistencia` | Personal, Admin | RF-38 |
| GET | `/api/personal/reservas-por-reubicar` | Personal, Admin | RF-60 |
| GET | `/api/personal/clientes?busqueda` | Personal, Admin | RF-32, RF-52 |
| GET | `/api/personal/reservas/:codigo/mesas-disponibles` | Personal, Admin | RF-37 |
| GET | `/api/personal/cuadricula?fecha` | Personal, Admin | RF-41 |
| GET / POST | `/api/admin/mesas` | Admin | RF-42 |
| PUT / DELETE | `/api/admin/mesas/:id` | Admin | RF-42, RF-44 |
| PATCH | `/api/admin/mesas/:id/estado` | Admin | RF-43, RF-45 |
| GET | `/api/admin/zonas` | Admin | RF-42 |
| GET / PUT | `/api/admin/horarios` | Admin | RF-46 |
| GET / POST / PUT / DELETE | `/api/admin/turnos[/:id]` | Admin | RF-47 |
| GET / PUT | `/api/admin/configuracion` | Admin | RF-48 |
| GET / POST / DELETE | `/api/admin/fechas-cerradas[/:fecha]` | Admin | RF-49 |
| GET / POST / DELETE | `/api/admin/bloqueos[/:id]` | Admin | RF-50 |
| GET / POST / PUT | `/api/admin/personal[/:id]` | Admin | RF-51 |
| PATCH | `/api/admin/usuarios/:id/estado` | Admin | RF-51, RF-52 |
| PATCH | `/api/admin/usuarios/:id/contrasena` | Admin | RF-59 |
| GET | `/api/admin/reportes/reservas?desde&hasta&agrupar` | Admin | RF-53 |
| GET | `/api/admin/reportes/ocupacion?desde&hasta` | Admin | RF-54 |
| GET | `/api/admin/reportes/cancelaciones?desde&hasta` | Admin | RF-55 |
| GET | `/api/admin/reportes/:tipo/csv` | Admin | RF-56 |
| GET | `/api/admin/auditoria?reserva&usuario&desde&hasta` | Admin | RF-58 |

**Advertencia de RF-45:** al desactivar una mesa, cerrar una fecha o crear un bloqueo con reservas futuras afectadas, la API no hace el cambio y responde 409 con `{ mensaje, total, reservas }`. La petición se repite con `confirmar: true`. Las reservas afectadas no se cancelan solas: siguen en `/api/personal/reservas-por-reubicar` hasta resolverlas (RF-60, RN-26).

**Cuentas del personal:** al editar, `contrasena` es opcional; permite al administrador asignar una nueva, porque no hay recuperación de contraseña (C-06). `/api/admin/usuarios/:id/estado` nunca cambia la cuenta de un administrador.

**Restablecer la contraseña (RF-59):** `/api/admin/usuarios/:id/contrasena` genera una contraseña temporal al azar, la guarda con bcrypt, la envía por correo simulado y la devuelve en `{ mensaje, usuario, contrasena, correo_enviado }`. El correo se escribe al momento en `correos-simulados/correo-contrasena-<id>.html`, sin pasar por `notificaciones`, para que la contraseña no quede legible en la base. Si no se puede escribir, la contraseña cambia igual, `correo_enviado` es `false` y el administrador se la comunica a la persona. Sirve para clientes y personal; con una cuenta de administrador o eliminada responde 404. No obliga a cambiarla al ingresar: el cliente puede cambiarla en su perfil (RF-06) y al personal se la cambia el administrador (RF-51).

**Límite de intentos (RNF-41):** en las dos APIs, `/api/auth/ingresar` responde 429 con los minutos que faltan mientras dura la pausa.

**Recordatorio:** `/api/recordatorios/responder` recibe `{ token, accion }`, con `accion` `confirmar` o `cancelar`. Un enlace vencido o no válido responde 400; una reserva ya cancelada o fuera de plazo, 409; una ya confirmada, 200 con un aviso.

**Configuración:** cada parámetro tiene su rango permitido en la tabla `configuracion`. `zona_horaria` no se edita desde la web.

### 11.2 `api-mobile` (puerto 3001) — solo clientes

La app móvil cubre **solo las funciones del cliente**: registro, ingreso, perfil, disponibilidad, crear, ver, modificar y cancelar sus reservas, y notificaciones in-app. **No incluye** panel del personal, administración, reportes, auditoría, envío de correos ni la respuesta al recordatorio (el enlace del correo abre la web).

| Método | Ruta | Requisito |
|---|---|---|
| POST | `/api/auth/registro` | RF-01, RF-02 |
| POST | `/api/auth/ingresar` (rechaza roles distintos de cliente) | RF-03, RF-04 |
| GET | `/api/auth/yo` | RF-03 |
| GET / PUT | `/api/perfil` | RF-05 |
| PUT | `/api/perfil/contrasena` | RF-06 |
| DELETE | `/api/perfil` | RF-07 |
| GET | `/api/disponibilidad?fecha&personas&zona` | RF-08 a RF-13 |
| GET | `/api/reservas/mias` | RF-18 |
| GET | `/api/reservas/:codigo` | RF-19 |
| POST | `/api/reservas` | RF-14 a RF-17 |
| PUT | `/api/reservas/:codigo` | RF-20 |
| PATCH | `/api/reservas/:codigo/cancelar` | RF-21 |
| GET | `/api/notificaciones` | RF-26 |
| PATCH | `/api/notificaciones/:id/leida` | RF-26 |

**Solo clientes (RF-04, CP-17):** `/api/auth/ingresar` responde 403 a una cuenta de personal o de administrador, y **todas** las rutas autenticadas exigen el rol cliente, también `/api/auth/yo` y `/api/disponibilidad` (en `api-web` basta con estar autenticado, porque el personal y el administrador también consultan la disponibilidad). Así un token de otro rol no sirve en ninguna ruta de esta API.

**Token:** dura 7 días (RNF-05), frente a las 8 horas de la web, porque escribir la contraseña en un teléfono es más incómodo.

Las dos APIs tienen código propio (no comparten carpetas ni paquetes). Lo que comparten es la base de datos y sus rutinas.

---

## 12. Frontend web recuperado

Se recuperaron 83 archivos del frontend Angular (versión del 26–27 de octubre) desde el historial local de VS Code. **Se reutiliza** como base de `frontend/web/`.

| Estado | Detalle |
|---|---|
| Recuperado | Rutas, guards de cliente y administrador, servicio de autenticación con interceptor JWT, flujo de reserva (disponibilidad, horarios, datos, confirmación), "Mis reservas" (solo cancelar), ingreso y registro, panel de administración (resumen, reservas, mesas, configuración, personal, reportes, auditoría). |
| Ubicación | `SIRM/frontend/web/`. Si faltan `package.json`, `angular.json` o `tsconfig*.json`, se regeneran con un proyecto Angular nuevo conservando `src/`. |
| Adaptar | Las rutas de API están en inglés (`/api/reservations`, `/api/admin/tables`…): cambiar a las de la sección 11.1 en `auth.service.ts`, `reservations.service.ts` y `admin-api.service.ts`. Revisar los nombres de campos de cada respuesta. |
| Falta construir | **Panel del personal** completo (no existía: rutas `/personal/...`, guard de personal), modificar reserva (cliente), perfil, centro de notificaciones, página de respuesta al recordatorio, alerta de inasistencias. |

### 12.1 App móvil (`frontend/mobile`)

Creada en F7 con Angular 22, Ionic 9 y Capacitor 9 (Android). Solo el cliente y solo habla con `api-mobile`.

| Aspecto | Decisión |
|---|---|
| Pantallas | Ingreso y creación de cuenta; cuatro pestañas: Reservar, Mis reservas, Avisos y Perfil; detalle, modificar y cancelar dentro de "Mis reservas"; Menú, Eventos y El restaurante desde los iconos de Reservar |
| Pasos para reservar | 3 desde el ingreso: buscar (personas, zona y día), elegir la hora y confirmar (RNF-11) |
| Sesión | El token (7 días) se guarda en el dispositivo (`localStorage`); un interceptor lo envía y, ante un 401, cierra la sesión y vuelve al ingreso |
| Dirección de la API | `src/app/core/api.ts`: `http://localhost:3001/api`, en el navegador y en Android. El teléfono por USB y el emulador llegan al PC con `adb reverse tcp:3001 tcp:3001`. Sin ese comando se cambia la constante `servidor`: `10.0.2.2` en el emulador o la IP del PC por Wi-Fi |
| Capacitor | `appId` `ec.sirm.app`, `webDir` `dist/mobile/browser`, `cleartext` activado (Android bloquea HTTP sin cifrar desde Android 9); `minSdkVersion` 26 |
| Diseño | `src/theme/variables.css` traduce la paleta de la web a variables de Ionic (RNF-29). Lo que no se puede deshacer se confirma con el diálogo de Ionic, no con `confirm()` |
| Código | Archivos, clases y variables en inglés; URL, textos y comentarios en español. Copia los modelos y la lógica del flujo de reserva de la web adaptados a Ionic, sin importarlos |
| Pruebas | Pruebas unitarias con el mismo runner que la web (`npm test -- --watch=false`) y el recorrido en el emulador de `docs/revision_app.md` |

---

## 13. Convenciones de código del backend (estilo `backend-HR`)

Ambas APIs siguen la estructura y el estilo del proyecto de referencia `backend-HR`:

| Aspecto | Convención |
|---|---|
| Lenguaje | JavaScript con módulos ES (`"type": "module"`), sin TypeScript |
| Dependencias base | `express` 5, `pg`, `dotenv`. Se agregan solo: `bcrypt`, `jsonwebtoken`; en `api-web` además `node-cron`, y en `api-mobile` `cors` (la web no lo necesita porque Angular usa su proxy; la app llama desde otro origen: `localhost:8100` en desarrollo y el WebView de Capacitor en Android). **No** se usa `nodemailer` (correos simulados) |
| Scripts | `npm run dev` (`node --watch src/app.js`), `npm start`, `npm test` (`node --test`) |
| Capas | `src/routes/` → `src/controllers/` → `src/services/` → `src/repositories/` → `src/database/connection.js` |
| Archivos | Uno por recurso: `reservas.routes.js`, `reservas.controller.js`, `reservas.service.js`, `reservas.repository.js` |
| Nombres | En español. Controladores con verbo de acción (`listarReservas`, `registrarReserva`); servicios con sufijo `Service` (`crearReservaService`); repositorios con sufijo `Repository` (`crearReservaRepository`) |
| Exportaciones | `export const` con funciones flecha `async` |
| Conexión | `Pool` de `pg` configurado con `DB_USER`, `DB_HOST`, `DB_DATABASE`, `DB_PASSWORD`, `DB_PORT`; `verificarConexion()` al iniciar |
| Rutas en `app.js` | `app.use('/api/reservas', reservasRoutes)` y ruta `GET /` informativa |
| Controladores | `try/catch`, validación de presencia y formato de los campos, `res.status(...).json({ mensaje, ... })` |
| Respuestas | Éxito: `{ mensaje: 'Reserva creada correctamente', reserva }`; listados: `{ mensaje, total, reservas }`; 404: `{ mensaje: 'Reserva no encontrada' }` |
| Repositorios | Solo SQL parametrizado (`$1`), devuelven `resultado.rows` o `resultado.rows[0]`. Las operaciones de reserva llaman a las rutinas: `SELECT sp_crear_reserva_cliente($1, $2, …)` |

**Mejoras sobre el ejemplo (manteniendo el estilo)**

1. **No calcular IDs con `MAX(id) + 1`:** las tablas usan `GENERATED BY DEFAULT AS IDENTITY`.
2. **No enviar `error.message` en respuestas 500.** Se agrega un ayudante `src/utils/errores.js` con `responderError(res, error, mensajePorDefecto)` que traduce errores de PostgreSQL:
   - `P0001` (regla de negocio de una rutina) → 400 o 409 con el mensaje en español de la rutina.
   - `23P01` (exclusión: solapamiento) → 409 "La mesa ya no está disponible en ese horario".
   - `23505` (único: correo repetido) → 409.
   - `23503` o `23001` (llave foránea; PostgreSQL 18 usa el segundo con `ON DELETE RESTRICT`) → 409.
   - `23514` (restricción `CHECK`) → 400.
   - `22xxx` de formato (por ejemplo, una fecha inexistente) → 400.
   - Cualquier otro → 500 con mensaje genérico; el detalle solo va a la consola.
3. **Middlewares** en `src/middlewares/`: `autenticar.js` (verifica JWT) y `autorizar.js` (`autorizar('personal', 'administrador')`). Sin sesión válida o con la cuenta desactivada → 401; rol no permitido → 403.
4. **`.env.example`** con las variables sin valores; `.env` nunca se sube al repositorio.
5. **Sin lógica de negocio en servicios:** el servicio arma los datos y llama al repositorio; las reglas están en la BD. El servicio sí aplica decisiones de la API (por ejemplo, el actor y el origen de la reserva).

---

## 14. Criterios de aceptación y pruebas

### 14.1 Criterios generales

| ID | Criterio |
|---|---|
| CA-01 | Un cliente inicia sesión, busca disponibilidad, crea, modifica y cancela una reserva, en la web y en la app. |
| CA-02 | **Nunca** hay dos reservas activas solapadas en la misma mesa, incluso con solicitudes simultáneas desde `api-web` y `api-mobile`. |
| CA-03 | **Nunca** se asigna una mesa con capacidad menor al grupo. |
| CA-04 | Se rechazan reservas fuera de horario o turno, en días cerrados, fechas cerradas o bloqueadas, fechas pasadas y que terminarían después del cierre. |
| CA-05 | El cliente no modifica ni cancela fuera del plazo de 2 h. |
| CA-06 | Un cliente no ve ni modifica reservas ajenas (probado por URL y por API directa). La API móvil rechaza cuentas de personal y administrador. |
| CA-07 | El personal ve el día, registra reservas (con o sin cuenta), confirma, marca llegada e inasistencia y reasigna mesas. |
| CA-08 | Los cambios del administrador en mesas, horarios, turnos, parámetros y bloqueos afectan la disponibilidad. |
| CA-09 | El cliente recibe notificaciones in-app; los correos simulados de confirmación y recordatorio se generan en `correos-simulados/`, y un fallo al generarlos no afecta a la reserva. |
| CA-10 | Toda acción sobre una reserva queda en la auditoría. |
| CA-11 | Las contraseñas están con hash en la BD. |
| CA-12 | La misma operación da el mismo resultado desde la web y desde la app. |
| CA-13 | La demo del flujo completo se ejecuta sin errores. |

### 14.2 Casos de prueba mínimos

| ID | Escenario | Resultado esperado |
|---|---|---|
| CP-01 | Reservar mesa libre para 4. | Confirmada, mesa de capacidad ≥ 4 (la menor posible), código único |
| CP-02 | Reservar con todas las mesas aptas de la zona ocupadas. | Sin horarios en esa zona; se indica la otra zona si tiene |
| CP-03 | Solapamiento parcial con la única mesa apta. | Rechazo |
| CP-04 | Reservar para 11 (cliente o personal). | Rechazo con el máximo (10) |
| CP-05 | Reservar un lunes. | Rechazo: el restaurante no atiende |
| CP-06 | 4 personas a las 20:30 y a las 21:00. | 20:30 aceptada; 21:00 no ofrecida |
| CP-07 | 8 personas a las 20:30. | No ofrecida (último ingreso de grupos 20:00) |
| CP-08 | Reservar a las 16:00. | Rechazo: fuera de turno |
| CP-09 | Fecha pasada o con menos de 2 h. | Rechazo |
| CP-10 | Reservas de 6 y de 7 personas. | 90 y 120 min |
| CP-11 | Cliente cancela 3 h antes y 1 h antes. | Primera aceptada; segunda rechazada; el personal sí puede |
| CP-12 | Modificar a un horario con y sin disponibilidad. | Primera actualizada; en la segunda la original intacta |
| CP-13 | Dos clientes, uno por `api-web` y otro por `api-mobile`, reservan la última mesa a la vez. | Solo una reserva se crea; la otra recibe 409 |
| CP-14 | Cuarta reserva activa. | Rechazo por límite de 3 |
| CP-15 | Cliente abre la reserva de otro o entra a `/api/admin`. | 403/404 |
| CP-16 | Personal entra a `/api/admin/configuracion`. | 403 |
| CP-17 | Cuenta de personal intenta ingresar en `api-mobile`. | Rechazo |
| CP-18 | Personal registra reserva telefónica sin cuenta. | Pendiente con nombre y teléfono, sin notificaciones |
| CP-19 | Personal marca "No asistió" a los 10 min y a los 16 min. | Primera rechazada; segunda aceptada |
| CP-20 | Cliente con 3 inasistencias en 90 días. | Alerta visible; el cliente sigue activo |
| CP-21 | Desactivar mesa con reservas futuras y luego eliminarla. | Advertencia; eliminación rechazada |
| CP-22 | Bloquear una fecha completa. | Sin disponibilidad ese día |
| CP-23 | Crear reserva con la generación de correos fallando (p. ej., carpeta sin permiso de escritura). | Reserva creada; notificación `fallida` con reintento |
| CP-24 | Confirmar desde el enlace del recordatorio. | Confirmada y auditada |
| CP-25 | Modificar una reserva. | Auditoría con valor anterior y nuevo |
| CP-26 | Registro con correo repetido (mayúsculas distintas). | Rechazo con mensaje claro |
| CP-27 | Disponibilidad con 10 usuarios concurrentes. | ≤ 2 s en el 95 % |
| CP-28 | Desactivar una mesa con una reserva futura y luego cambiar la reserva de mesa. | Aparece en el aviso con el motivo; al cambiarla, desaparece |

Las pruebas CP-01 a CP-14 y CP-19 se automatizan contra la base de datos (`backend/schemas/pruebas`). CP-13 usa dos conexiones simultáneas. Los casos añadidos después (CP-29 en adelante) y el resultado de todos están en `docs/pruebas.md`.

---

## 15. Plan de implementación con Claude Code

### 15.1 Forma de trabajo
1. Se trabaja por **bloques** (una o varias fases juntas), en orden. El plan se aprueba al inicio del bloque y luego se ejecuta completo.
2. Al inicio de cada sesión: Claude Code lee `CLAUDE.md` y este documento; se le pide **primero un plan** (modo plan) y se revisa antes de que escriba código.
3. Cada fase termina con su **definición de terminado** verificada, un commit y una entrada en la bitácora de decisiones.
4. Cualquier cosa que no esté en este alcance se rechaza o pasa por control de cambios (sección 18).

### 15.2 Fases

| Fase | Contenido | Definición de terminado | Sprint |
|---|---|---|---|
| **F0. Preparación** | Ordenar `SIRM/` según la sección 5 (mover el frontend recuperado a `frontend/web/`, crear `backend/schemas/` y `backend/api-web/` con `package.json` y `.env.example`), Git, `.gitignore` (incluye `.env` y `node_modules`). `frontend/mobile` y `backend/api-mobile` se crean en F6 y F7 | Estructura lista, `frontend/web` compila y primer commit | 1 |
| **F1. Base de datos** | `schema.sql` inicial a partir de la base real; migraciones con BD-01 a BD-05 y las rutinas de 10.3; `datos_prueba.sql`; pruebas de reglas con `node:test` en `backend/schemas/pruebas/` (con su propio `package.json`) | `schema.sql` crea la base completa en una base vacía; CP-01 a CP-14 y CP-19 pasan, incluida la concurrencia | 1 |
| **F2. `api-web` base** | Conexión, `utils/errores.js`, middlewares, auth (registro, ingreso, yo), perfil, disponibilidad, reservas del cliente, notificaciones in-app | Endpoints probados con Postman/REST Client; CP-15 pasa | 1 |
| **F3. Web del cliente** | En `frontend/web/`: adaptar rutas de API, agregar modificar reserva, perfil y notificaciones | CA-01 en web | 2 |
| **F4. Personal y administración** | Endpoints `/api/personal` y `/api/admin`; construir el panel del personal y conectar el panel de administración recuperado, con reportes y auditoría | CA-07, CA-08, CP-16, CP-18 a CP-22 | 2 |
| **F5. Correos simulados y recordatorios** | Tarea programada en `api-web` (`node-cron`) que procesa `notificaciones` pendientes y escribe los correos simulados en `correos-simulados/`, reintentos, recordatorios y enlace de respuesta. Sin SMTP ni cuentas externas | CA-09, CP-23, CP-24 | 3 |
| **F6. `api-mobile`** | En `backend/api-mobile/`: misma estructura de capas que `api-web` (sin copiar código compartido), solo endpoints de la sección 11.2, rechazo de roles no cliente; sin migraciones propias | CP-13, CP-17 | 3 |
| **F7. App móvil** | En `frontend/mobile/`, Ionic + Angular + Capacitor: ingreso, registro, disponibilidad, reservar, mis reservas, modificar, cancelar, notificaciones, perfil; APK de prueba | CA-01 y CA-12 en Android. **Hecha:** `docs/revision_app.md` | 3 |
| **F8. Cierre** | GitHub Actions (PostgreSQL de servicio + `schema.sql` + pruebas), respaldo y restauración, README, manual de usuario, mediciones de 9.1 (CP-27, memoria, Lighthouse), ensayo de la demo | CA-01 a CA-13; matriz de 9.3 sin filas **Pendiente** salvo las que dependen de la prueba con usuarios. **Hecha:** `docs/mediciones.md`, `docs/respaldo.md`, `docs/manual_usuario.md` y `docs/guion_demo.md` (con su ensayo); la primera ejecución del workflow ocurre con el push | 4 |

### 15.3 Estrategia si falta tiempo
Se recorta primero lo **C** y luego lo **S**. El producto mínimo viable (todo lo **M**) es: base de datos con reglas y pruebas, `api-web` y web para los tres roles, `api-mobile` y app con el flujo del cliente.

### 15.4 Roles del equipo
Los del Plan, sección 8.1. El Plan prevé que el papel de coordinador rote en cada sprint.

| Rol | Responsable principal | Respaldo |
|---|---|---|
| Coordinador / Scrum Master (Project Manager) | Alex André Granda Rodríguez | Joel Sebastián Santana Chuqui |
| Responsable de producto | Jaime Alberto García Troya | William David Miranda Condemaita |
| Responsable de datos y backend | Juan Fernando Sánchez Jumbo | William David Miranda Condemaita |
| Responsable de web | Juan Fernando Sánchez Jumbo | Jaime Alberto García Troya |
| Responsable de móvil | Joel Sebastián Santana Chuqui | Jaime Alberto García Troya |
| Responsable de calidad y documentación | William David Miranda Condemaita | Alex André Granda Rodríguez |

---

## 16. Riesgos

| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R-01 | Ampliar el alcance durante el desarrollo | Alta | Alto | Sección 8 y control de cambios; Claude Code instruido para no salir del alcance |
| R-02 | Errores en disponibilidad y solapamientos | Media | Alto | F1 primero, con pruebas automáticas antes de cualquier API |
| R-03 | Doble reserva por solicitudes simultáneas desde dos APIs | Media | Alto | Restricción de exclusión, reservas procesadas de una en una (`LOCK TABLE`) y CP-13 |
| R-04 | Las dos APIs divergen en comportamiento | Media | Alto | Reglas solo en la BD; APIs delgadas; CA-12 |
| R-05 | Esfuerzo de web + móvil + dos APIs supera al equipo | Alta | Alto | `api-mobile` es un subconjunto pequeño; móvil reutiliza Angular; MoSCoW |
| R-06 | Lógica en PL/pgSQL difícil de depurar para el equipo | Media | Medio | Rutinas pequeñas, mensajes claros, pruebas por regla y comentarios en `schema.sql` |
| R-07 | Dependencia de servicios de correo externos | Baja | Medio | Correos simulados en archivos; notificación in-app como canal principal |
| R-08 | Errores de zona horaria | Media | Medio | `fn_ahora_local()` única; zona configurada |
| R-09 | Pérdida del código otra vez | Media | Alto | Repositorio remoto en GitHub desde F0 y push al cerrar cada fase |
| R-10 | Desbalance de carga en el equipo | Media | Medio | Kanban con límite de trabajo en curso y retrospectivas |

---

## 17. Supuestos y restricciones

**Supuestos:** el sistema no se despliega a producción (se ejecuta en local para la demo); un único restaurante y local; datos ficticios; una sola zona horaria (America/Guayaquil); PostgreSQL 14 o superior; servidores locales o gratuitos suficientes para la demo; el cliente usa navegador moderno o Android 10+.

**Restricciones:** solo herramientas gratuitas o académicas; entrega dentro del plazo académico: la sustentación es el 12 de enero de 2027; web y app coherentes y demostrables en vivo; datos personales según principios de la LOPDP; documentación en los formatos de la materia.

---

## 18. Entregables y control de cambios

| # | Entregable | Formato |
|---|---|---|
| E-01 | Plan de Ingeniería (actualizado con la sección 1.4) | `.docx` |
| E-02 | Este documento de alcance | `.md` |
| E-03 | Gestión de cambios y bitácora de decisiones (`docs/gestion_cambios.md`) | `.md` |
| E-04 | Historias de usuario con criterios de aceptación (`docs/historias_usuario.md`) | `.md` |
| E-05 | Especificación de requisitos (SRS) según ISO/IEC/IEEE 29148 (`docs/srs_29148.md`) y fuente de cada requisito (`docs/fuentes_requisitos.md`) | `.md` |
| E-06 | Casos de uso y modelos UML (`docs/casos_uso.md` y `docs/uml/`) | `.md` / `.puml` / `.svg` / `.png` |
| E-07 | Modelo de datos: ER y diccionario (`docs/modelo_datos.md`) | `.md` / `.pdf` / imagen |
| E-08 | Arquitectura (`docs/arquitectura.md`), diseño con clases y secuencias (`docs/diseno.md`) y wireframes web y móvil (`docs/wireframes.md`) | `.md` / imagen |
| E-09 | Código: `backend/schemas/`, `backend/api-web/`, `backend/api-mobile/`, `frontend/web/`, `frontend/mobile/` | Repositorio Git |
| E-10 | Casos de prueba y resultados (`docs/pruebas.md`), matriz ISO/IEC 9126 (`docs/trazabilidad_iso9126.md`) y matriz de trazabilidad integral (`docs/trazabilidad_integral.md`) | `.md` |
| E-11 | Manual de instalación y de usuario (`README.md` y `docs/manual_usuario.md`) | `.md` / `.pdf` |
| E-12 | Demo final (web y móvil), con el guion `docs/guion_demo.md` | Presentación / video |
| E-13 | Sustentación (`docs/guion_sustentacion.md`) e índice del documento técnico final (`docs/documento_final_indice.md`) | `.md` / `.docx` |

E-03 y E-04 no tenían contenido hasta la versión 4.21: la lista pasaba de E-02 a E-05. Se usaron para dos documentos nuevos, sin renumerar los demás.

**Control de cambios:** toda modificación de las secciones 6, 7 u 8 se documenta (qué, por qué, a qué afecta), se evalúa su impacto, la aprueba el equipo (y el docente si es significativa), se registra en la bitácora (DEC-xx) y el registro de cambios (CAM-xx), los dos en `docs/gestion_cambios.md`, y se incrementa la versión de este documento.

| Versión | Fecha | Cambio | Autor |
|---|---|---|---|
| 1.0 | sep-2026 (aprox.) | Versión inicial | *(equipo)* |
| 2.0 | oct-2026 (aprox.) | Realineado al Plan: web y móvil, tres roles, zonas, turnos, ISO/IEC 9126 | *(equipo)* |
| 3.0 | 25-oct-2026 | Máximo 10 sin unión de mesas; sin push ni recuperación de contraseña; volumen reducido; `mesa_id` en reservas | *(equipo)* |
| 4.0 | 11-dic-2026 | Estructura `frontend/{web,mobile}` y `backend/{schemas,api-web,api-mobile}`; migraciones; APIs separadas para web y móvil; reglas en PostgreSQL; Ionic; estilo `backend-HR`; correcciones de BD; frontend recuperado; plan con Claude Code | *(equipo)* |
| 4.1 | 11-dic-2026 | Aclaraciones de F1: anticipación para todos los roles, qué cuenta para el límite de 3, mesa ocupada por una Completada y correcciones de estado (RF-32, RN-05, RN-11, RN-12, 7.1); estado real de la base (10.1); simplificación de las rutinas | *(equipo)* |
| 4.2 | 11-dic-2026 | F2: `sp_eliminar_cuenta` para RF-07 (10.3); respuestas 400 por formato, 401 y 403 (13); la zona se envía por nombre (11) | *(equipo)* |
| 4.3 | 11-dic-2026 | F4: `/api/personal/clientes` (sin él no se puede registrar a un cliente con cuenta, RF-32) y `/api/personal/reservas/:codigo/mesas-disponibles` (el personal no tiene otra forma de ver las mesas, RF-37) (11.1) | *(equipo)* |
| 4.4 | 12-dic-2026 | F4: reportes y auditoría pasan de F8 a F4; `/api/personal/cuadricula` (RF-41); advertencia con `confirmar` (RF-45), también al cerrar una fecha; contraseña opcional al editar al personal (RF-51); rango permitido de cada parámetro (RF-48); rutinas nuevas (10.3) | *(equipo)* |
| 4.5 | 12-dic-2026 | Correos simulados en archivos `.html`; sin SMTP, `nodemailer` ni cuentas externas (OE-05, 5, 6.4, NA-02, RNF-09, 13, CA-09, CP-23, F5, R-07). Trabajo por bloques de fases (15.1) | *(equipo)* |
| 4.6 | 12-dic-2026 | F5: reintentos de correos configurables (3, 6.4), recordatorio nuevo al cambiar la fecha u hora y página `/recordatorio` (RF-29, 6.4, 10.3, 11.1). Cierre de la web: carpeta `docs/` con la revisión y el guion de pruebas (5) | *(equipo)* |
| 4.7 | 13-dic-2026 | Sección 9 completa según ISO/IEC 9126: las 27 subcaracterísticas con requisito y verificación (RNF-25 a RNF-36), calidad en uso (RNF-37 a RNF-40) y matriz de trazabilidad (9.3); F8 y E-10 | *(equipo)* |
| 4.8 | 13-dic-2026 | Contraseña fuerte (8 a 72 caracteres con mayúscula, minúscula, número y símbolo) al registrarse, cambiarla y asignarla al personal (RF-01, RF-06, RF-51, RNF-01); botón para ver u ocultar la contraseña en la web | *(equipo)* |
| 4.9 | 13-dic-2026 | F6: en `api-mobile` todas las rutas autenticadas exigen el rol cliente y el token dura 7 días (11.2); `cors` solo en `api-mobile`, porque la app no tiene proxy (13) | *(equipo)* |
| 4.10 | 13-dic-2026 | F7: la app móvil (12.1) con sus decisiones (3 pasos para reservar, token en el dispositivo, dirección de la API según la plataforma, Capacitor y estilo Ionic) y la definición de terminado de F7 cumplida | *(equipo)* |
| 4.11 | 14-dic-2026 | F8: integración continua en `.github/workflows/pruebas.yml` con PostgreSQL 18 y las pruebas de la base y de las dos APIs (5); documentos de cierre en `docs/` (5, 15.2, E-11, E-12): mediciones de 9.1, respaldo, manual de usuario y guion de la demo. Sin cambios en los requisitos ni en la base | *(equipo)* |
| 4.12 | 14-dic-2026 | Páginas estáticas de contenido, sin backend ni requisitos nuevos: en la web `/menu`, `/acerca`, `/eventos`, `/contacto`, `/politicas` y `/faq`, enlazadas desde el encabezado y el pie; en la app, La carta, El restaurante y Eventos. El horario publicado y las reglas que se muestran son los de `horarios_atencion` y `configuracion`, no los del local real | *(equipo)* |
| 4.13 | 17-dic-2026 | El administrador restablece la contraseña de un cliente o del personal a `Hermos#123`, guardada en `configuracion` (C-06, 3, RF-59, 11.1; migración 019). Botón en Clientes y Personal de la web; la app móvil no cambia | *(equipo)* |
| 4.14 | 18-dic-2026 | Contraseñas según ISO/IEC 27001:2022 (5.17, 8.5 y 8.24): máximo de 72 bytes también al ingresar, lista de bloqueo en las dos APIs y restablecimiento con una temporal al azar en lugar de `Hermos#123` (C-06, 3, RF-01, RF-06, RF-51, RF-59, RNF-01, 11.1; migración 020) | *(equipo)* |
| 4.15 | 18-dic-2026 | Contraseñas según ISO/IEC 27002:2022 (5.17) y NIST SP 800-63B-4: de 15 a 72 caracteres sin mezcla obligatoria, rechazo de patrones predecibles y datos personales, y pausa del ingreso tras 10 incorrectas (RNF-41, nuevo). Cambian 3, RF-01, RF-06, RF-51, RF-59, RNF-01, 10.3 y 11; migración 021 | *(equipo)* |
| 4.16 | 19-dic-2026 | El mínimo de la contraseña baja de 15 a 12 caracteres, por comodidad al escribirla en el teléfono; es una desviación justificada de NIST SP 800-63B-4. Se mantienen el rechazo de patrones y el límite de intentos (RF-01, RF-06, RF-51, RNF-01). Sin cambios en la base | *(equipo)* |
| 4.17 | 19-dic-2026 | `sp_eliminar_cuenta` y `sp_editar_mesa` pasan a procedimientos (`CALL`) y tres triggers nuevos: fecha de actualización de `configuracion`, auditoría solo de inserción (RN-21) y capacidad de la mesa (RN-02). Sin cambios en las APIs para el usuario (7, 10.3); migración 022 | *(equipo)* |
| 4.18 | 19-dic-2026 | Aviso fijo de las reservas cuya mesa quedó fuera de servicio, hasta que se resuelvan; antes solo se advertía una vez, al hacer el cambio (RF-60, RN-26 y CP-28, nuevos; RF-45, 10.3, 11.1). Migración 023. Solo web | *(equipo)* |
| 4.19 | 19-dic-2026 | La contraseña temporal llega a la persona por correo simulado, sin guardarse en `notificaciones`, y el administrador puede copiarla con un botón (C-06, RF-59, NA-03, 11.1). Sin cambios en la base ni en la app | *(equipo)* |
| 4.20 | 19-dic-2026 | Documentos de E-06, E-07 y E-08 en `docs/`: casos de uso, modelo de datos, arquitectura y wireframes (5, 18). Corregidas las pantallas y la dirección de la API de la app (12.1). Sin cambios en los requisitos, la base ni el código | *(equipo)* |
| 4.21 | 19-dic-2026 | Cierre documental del segundo parcial. NA-10 precisa qué se excluye del menú y RF-61 (nuevo, prioridad C) recoge las páginas informativas que existen desde la 4.12 (6.9). Completados integrantes, docente, roles (15.4) y plazo (17); entregables E-03, E-04, E-05 y E-13 (18). Sin cambios en la base ni en el código | *(equipo)* |
| 4.22 | 20-dic-2026 | Revisión del equipo: RNF-37 a RNF-40 tienen prioridad S (9.2) y las versiones 1.0 y 2.0, fecha aproximada (18). En `docs/`: enlaces entre necesidades y requisitos confirmados, cambios aprobados por el Project Manager, motivo de CAM-26 y decisión DEC-18. Sin cambios en la base ni en el código | *(equipo)* |
