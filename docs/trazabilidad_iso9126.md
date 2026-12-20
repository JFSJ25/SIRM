# Trazabilidad ISO/IEC 9126

Alcance 4.22, sección 9. Última actualización: 20 de diciembre de 2026, con las cinco suites, Lighthouse, el respaldo y el recorrido de la app repetidos sobre la versión actual. Partes revisadas: `backend/schemas`, `backend/api-web`, `backend/api-mobile`, `frontend/web` y `frontend/mobile`. Solo quedan en Pendiente las filas que dependen de la prueba con personas.

**Estados**
- **Cumple:** hay evidencia concreta (prueba automática, archivo o registro de revisión) para lo que existe hoy.
- **Parcial:** lo que existe cumple, pero falta una verificación manual o la prueba con personas.
- **Pendiente:** no hay evidencia todavía.

**Dónde está la evidencia**
- Base: `backend/schemas/pruebas/*.test.js` (`npm test` en `backend/schemas`).
- API web: `backend/api-web/test/*.test.js` (`npm test` en `backend/api-web`) y `backend/api-web/test/api-web.http`.
- API móvil: `backend/api-mobile/test/*.test.js` (`npm test` en `backend/api-mobile`) y `backend/api-mobile/test/api-mobile.http`. `coexistencia.test.js` levanta `api-web` en el puerto 3102 junto a `api-mobile` en el 3101, sobre `sirm_pruebas`.
- Web: `frontend/web/src/app/**/*.spec.ts` (`npm test -- --watch=false`) y el recorrido en navegador registrado en [revision_web.md](revision_web.md).
- App: `frontend/mobile/src/app/**/*.spec.ts` (`npm test -- --watch=false`) y el recorrido en el emulador de Android registrado en [revision_app.md](revision_app.md), con capturas en [capturas_app](capturas_app). Las pruebas de la app se citan con el prefijo `mobile/`.
- Diseño: [casos_uso.md](casos_uso.md), [arquitectura.md](arquitectura.md), [diseno.md](diseno.md), [modelo_datos.md](modelo_datos.md) y [wireframes.md](wireframes.md).
- Casos de prueba con su resultado: [pruebas.md](pruebas.md). Necesidad, diseño y código de cada requisito: [trazabilidad_integral.md](trazabilidad_integral.md).
- Cierre: [mediciones.md](mediciones.md) (CP-27, memoria, `EXPLAIN`, Lighthouse e instalación desde cero), [respaldo.md](respaldo.md), [guion_demo.md](guion_demo.md) (con su ensayo) y [manual_usuario.md](manual_usuario.md). Integración continua: `.github/workflows/pruebas.yml`.
- Las pruebas se citan como `archivo › nombre de la prueba`.

## 9.1 Calidad interna y externa

| Característica | Subcaracterística | RNF | Dónde se implementa | Evidencia | Estado |
|---|---|---|---|---|---|
| Funcionalidad | Idoneidad | RNF-25 | Todo el sistema | Matriz RF → prueba (abajo): todos los RF de prioridad M tienen al menos una prueba, en las dos plataformas donde el alcance los pide | Cumple |
| Funcionalidad | Exactitud | RNF-03 | Formularios de `frontend/web` (`required`, rangos; contraseña de 12 a 72 caracteres con `shared/password-rules.ts` y `shared/password-input`); controladores de `api-web` y de `api-mobile` (`utils/validaciones.js` y `revisarContrasena` en `utils/contrasenas.js` de cada una); `CHECK` y rutinas de la base | `api.test.js › CP-26: correo repetido con otras mayúsculas, y datos con mal formato`; `api.test.js › RNF-03: la contraseña debe ser fuerte al registrarse y al cambiarla`; `password-input.spec.ts` (misma regla en la web y botón para ver u ocultar); `api.test.js › Errores al reservar: 400 por el dato pedido, 409 por el estado actual`; `personal.test.js › Al registrar: datos incompletos, 11 personas (CP-04) y menos de 2 horas`; `reportes.test.js › Reportes con datos que no valen`; `api.test.js › Un cuerpo que no es JSON responde 400`; en la API móvil, `api-mobile/api.test.js › RNF-03: datos con mal formato y contraseñas débiles responden 400` (mismas reglas y mismos mensajes); en la app, `mobile/password-input.spec.ts` y `mobile/profile-page.spec.ts › does not send a weak password` (`shared/password-rules.ts` repite la regla y el mensaje de la API) | Cumple |
| Funcionalidad | Exactitud | RNF-07 | Restricción `reservas_mesa_sin_solapamiento`; `fn_crear_reserva_interna` | `crear_reserva.test.js › CP-03`; `concurrencia.test.js › CP-13` (2 y 10 conexiones simultáneas) y `› RN-01: aunque se inserte sin usar las rutinas, la tabla rechaza el solapamiento`; `api-mobile/coexistencia.test.js › CP-13 y CA-02: dos clientes piden la última mesa a la vez, uno por cada API` (las dos APIs corriendo a la vez: una reserva creada, la otra 409) | Cumple |
| Funcionalidad | Interoperabilidad | RNF-26 | Rutas de la sección 11.1 en `api-web/src/routes` y de la 11.2 en `api-mobile/src/routes`; fechas `AAAA-MM-DD` y horas `HH:MM`; en la app, `core/api.ts` y los servicios de `core/` | `test/api-web.http` y `api-mobile/test/api-mobile.http`; todas las pruebas de las dos APIs usan HTTP/JSON y comparan fechas y horas en ese formato (`api.test.js › Ciclo de la reserva`, `api-mobile/api.test.js › Ciclo completo del cliente`); `mobile/reservations.service.spec.ts` compara cada ruta, método y parámetro de la app con esa misma lista, y el recorrido en el emulador la usó de verdad | Cumple |
| Funcionalidad | Seguridad | RNF-01 | `utils/contrasenas.js` (bcrypt, 72 bytes) y `utils/contrasenas-bloqueadas.js` de `api-web` y de `api-mobile`; `shared/password-input` en la web y en la app | `api.test.js › Registro, ingreso y sesión (RF-01, RF-03, CA-11)` y `api-mobile/api.test.js › Ciclo completo del cliente`: el hash empieza con `$2b$10$` y la API nunca lo devuelve; `password-input.spec.ts` en la web y `mobile/password-input.spec.ts` en la app (contraseña fuerte y botón para ver u ocultar); `contrasenas.test.js` y `api.test.js › RNF-01` en las dos APIs (12 caracteres, 72 y 73 bytes, patrones y datos personales, ingreso sin truncar) | Cumple |
| Funcionalidad | Seguridad | RNF-02 | `api-web/src/repositories/` y `api-mobile/src/repositories/` | Revisión de los 11 repositorios de `api-web` y los 4 de `api-mobile`: todo valor va como `$1, $2…`; lo único que se inserta en el texto es la lista fija de columnas `COLUMNAS_TURNO` de `horarios.repository.js`. La app no escribe SQL: solo llama a `api-mobile` | Cumple |
| Funcionalidad | Seguridad | RNF-04 | `middlewares/autenticar.js` y `autorizar.js` de las dos APIs (en `api-mobile` todas las rutas autenticadas exigen el rol cliente); propiedad en las rutinas (`RN-16`) | `api.test.js › CP-15` (2 pruebas); `admin.test.js › CP-16: solo entra el administrador` y `› RF-59` (personal y cliente reciben 403 al restablecer); `reportes.test.js › CP-16`; `personal.test.js › Solo entran personal y administrador`; `correos.test.js › El token del recordatorio no inicia sesión…`; `api-mobile/api.test.js › CP-17: una cuenta de personal o de administrador no ingresa en la app (RF-04)` (el ingreso da 403 y su token no sirve en ninguna ruta) y `› CP-15: un cliente no ve ni cambia lo de otro, y /api/admin no existe`; en la app, `mobile/sign-in-page.spec.ts › shows the message of the API when the account is not a customer` y el guard `core/auth/customer.guard.ts` | Cumple |
| Funcionalidad | Seguridad | RNF-05 | `auth.service.js`: `expiresIn: '8h'` en `api-web` y `'7d'` en `api-mobile`; en la app, el token vive en `localStorage` y el interceptor cierra la sesión ante un 401 | `api.test.js › RNF-05: un token de sesión vencido responde 401`; `api-mobile/api.test.js › RNF-05: el token dura 7 días y uno vencido responde 401`; `mobile/auth.service.spec.ts › creates an account and keeps the session in the device` y `› closes the session and goes to sign in when the API rejects the token`. En el emulador, la sesión siguió abierta después de que Android cerrara la app (`revision_app.md`, observación 2) | Cumple |
| Funcionalidad | Seguridad | RNF-41 | `fn_registrar_ingreso` y `configuracion` (migración 021); `auth.service.js` de las dos APIs | `ingreso.test.js` en `schemas`, `api-web` y `api-mobile` (10 fallos → 429, también con la correcta; el ingreso correcto borra la cuenta; intentos simultáneos); `coexistencia.test.js › RNF-41` (los fallos de la web y la app se suman) | Cumple |
| Funcionalidad | Seguridad | RNF-06 | `utils/errores.js` (`responderError`); la búsqueda de clientes devuelve el correo solo al administrador, para el personal llega `null` (`personal.repository.js`; `personal.test.js › RF-32: reserva para un cliente con cuenta…`) | `errores.test.js › RNF-06…` en las dos APIs; CP-15, CP-16 y CP-17 (arriba). La app solo muestra el campo `mensaje` que recibe (`core/api-error.ts`) | Cumple |
| Funcionalidad | Cumplimiento | RNF-27 | Ver la lista de chequeo LOPDP (abajo) | Lista de chequeo LOPDP, revisada también en la app | Cumple |
| Fiabilidad | Madurez | RNF-08 | Cada operación de reserva es una rutina (una transacción); restricción de exclusión | `modificar_cancelar.test.js › CP-12: modifica si hay disponibilidad; si no, la original queda intacta`; `npm test` de `schemas`, `api-web` y `api-mobile` sin fallos al cierre de este bloque (abajo); en F8 se corrigió una prueba de `esquema.test.js` que fallaba solo los lunes por los datos de prueba, no por la base | Cumple |
| Fiabilidad | Tolerancia a fallos | RNF-09 | `correos.service.js` (el fallo queda `fallida` y se reintenta); `connection.js` de las dos APIs (`pool.on('error')`); `errores.js` | `correos.test.js › CP-23: si no se puede escribir, la reserva se crea y el correo se reintenta`; `errores.test.js › RNF-09: con la base detenida responde 500 con un mensaje claro` en `api-web` y en `api-mobile`. Si PostgreSQL se reinicia, la API lo anota y vuelve a conectarse (`revision_web.md`, corrección 3; en F8, al recrear `sirm_pruebas` con las APIs corriendo, la consola mostró "Se perdió una conexión con PostgreSQL" y la API siguió respondiendo). Prueba con el servicio detenido, el 19/12/2026: durante más de un minuto y medio sin PostgreSQL, las dos APIs respondieron 500 "Error al verificar la sesión", sin detalles internos, y siguieron en marcha. La web mostró ese mensaje en "Mis reservas". Al iniciar el servicio, las dos volvieron a responder y la web mostró las reservas, sin reiniciar nada. Como ese mensaje parecía un problema de la cuenta, ahora dice "El servicio no está disponible. Intenta en unos minutos": `api.test.js › RNF-09: sin base de datos, el mensaje dice que el servicio no está disponible`, en las dos APIs | Cumple |
| Fiabilidad | Recuperabilidad | RNF-10 | `docs/respaldo.md`: respaldo con pgAdmin (Backup, formato Custom) o `pg_dump -Fc`, y restauración con Restore o `pg_restore` | `respaldo.md`, prueba del 14/12/2026: `sirm` respaldada y restaurada en `sirm_restaurada`, con los mismos conteos en las 11 tablas, 33 rutinas y 102 restricciones; la misma disponibilidad y una reserva creada en las dos. Repetida el 19/12/2026 con las migraciones 019 a 023: 38 rutinas, 4 triggers, 104 restricciones y el mismo contenido en las 11 tablas | Cumple |
| Fiabilidad | Cumplimiento | RNF-28 | `schema.sql`: llave primaria en cada tabla, llaves foráneas, `CHECK` en columnas y tablas, la exclusión y la FK compuesta `(mesa_id, zona_preferida_id)` | Lista de chequeo de la base (abajo); `esquema.test.js › BD-02: mesa_id se verifica aunque no haya zona preferida`; `concurrencia.test.js › RN-01` | Cumple |
| Usabilidad | Comprensibilidad | RNF-12 | Flujo de reserva de la web y de la app | Prueba con ≥ 5 personas (`guion_pruebas_usuarios.md`) | Pendiente (personas) |
| Usabilidad | Comprensibilidad | RNF-15 | Mensajes de las rutinas (`RAISE EXCEPTION` en español, con la regla en `DETAIL`); `errores.js`; pantallas de la web | Los 38 `RAISE EXCEPTION` de `schema.sql` están en español y todos los que ve el usuario llevan `DETAIL` (el que no, falta de un parámetro, es interno y responde 500). Las pruebas de la base comparan el mensaje (`apoyo.js › rechaza`); `errores.test.js › Las reglas de la base llegan con su mensaje…`; navegador en `revision_web.md`; en la app, los mensajes de la base se vieron tal cual en el emulador y en `mobile/my-reservations-page.spec.ts › shows the message of the API when the time limit has passed (RN-08)` | Cumple |
| Usabilidad | Facilidad de aprendizaje | RNF-13 | Panel del personal | Prueba con ≥ 3 personas (`guion_pruebas_usuarios.md`) | Pendiente (personas) |
| Usabilidad | Operabilidad | RNF-11 | Web: inicio → `/reservar`. App: pestaña "Reservar" | `revision_web.md`: 4 pasos desde el ingreso (2 si la búsqueda empezó en el inicio). `revision_app.md`: 3 pasos en la app (buscar, elegir la hora y confirmar), contados también en el emulador y en `mobile/reservation-page.spec.ts › creates the reservation in 3 steps…` | Cumple |
| Usabilidad | Operabilidad | RNF-14 | Bootstrap y `styles.css` | `revision_web.md`: todas las páginas a 375, 820 y 1366 px, sin desbordes, después del rediseño | Cumple |
| Usabilidad | Atractividad | RNF-29 | `frontend/web/src/styles.css` (variables `--color-*`) y `frontend/mobile/src/theme/variables.css` (las mismas en variables de Ionic) | Diseño único en la web (`revision_web.md`, rediseño) y la misma paleta y letra en la app, con sus componentes Ionic (`revision_app.md` y capturas del emulador); después, la app tomó también la barra amarilla, el logo y la mesa de la web (`revision_app.md`, rediseño). La carta y el inicio llevan fotos de los platos, en la web y en la app (`revision_web.md` y `revision_app.md`, fotos de los platos; captura 09 de la app). Eventos y Acerca llevan fotos, y las bandas, texturas con contraste medido (`revision_web.md`, fondos con textura). Falta la encuesta (media ≥ 4) | Parcial (personas) |
| Usabilidad | Cumplimiento | RNF-30 | Plantillas de `frontend/web` y de `frontend/mobile` | Lighthouse 13 (Accesibilidad), el 19/12/2026 en 26 páginas de la web, en escritorio y en celular: **100 en todas**, después de corregir el contraste de un texto en `/personal` (`mediciones.md`). La meta es 80. Revisión de las 48 plantillas de la web: todo `input`, `select` y `textarea` tiene `label` o `aria-label`; las acciones son `button` o enlaces; no hay imágenes sin `alt`; `index.html` con `lang="es"`. En la app, cada `ion-input` lleva `label`, los botones de icono `aria-label` y los mensajes `role="alert"` o `role="status"` | Cumple |
| Eficiencia | Comportamiento temporal | RNF-16 | `fn_horarios_disponibles`; índices | `api-web/rendimiento.test.js › CP-27: disponibilidad con 10 usuarios a la vez` y `api-mobile/rendimiento.test.js › CP-27 … en la API móvil`: 200 consultas con 97 reservas, 95 % en 21 a 53 ms. Las dos APIs a la vez, como procesos aparte sobre `sirm` (10 clientes en cada una): 95 % en 75 ms (web) y 64 ms (móvil), sin errores (`mediciones.md`). La meta es 2 s | Cumple |
| Eficiencia | Utilización de recursos | RNF-31 | `connection.js` de las dos APIs: `max: 10`, escrito a la vista | Las dos pruebas de rendimiento exigen menos de 200 MB al terminar CP-27: 85 a 87 MB en todas las mediciones, contando la API y las pruebas. Las dos APIs a la vez durante la carga: memoria máxima de 64 MB (`api-web`) y 61 MB (`api-mobile`) (`mediciones.md`) | Cumple |
| Eficiencia | Cumplimiento | RNF-32 | Índices `reservas_fecha_estado_idx` y `reservas_usuario_fecha_idx` de `schema.sql` | `EXPLAIN ANALYZE` sobre `sirm` (`mediciones.md`): con 100 reservas PostgreSQL lee la tabla completa, que con tan pocas filas es lo correcto; con un historial de tres años (19 270 reservas) `fn_listar_reservas` usa `reservas_fecha_estado_idx` y la búsqueda por cliente usa `reservas_usuario_fecha_idx`. Lo repite `esquema.test.js › RNF-32: las búsquedas por fecha y estado y por cliente usan sus índices` | Cumple |
| Mantenibilidad | Analizabilidad | RNF-18 | `api-web/src` y `api-mobile/src`: `routes → controllers → services → repositories → database`; reglas en rutinas de la base, nunca repetidas en JavaScript. En la app, `core/` (servicios), `shared/` y `pages/` | Lista de chequeo de convenciones (abajo); `revision_web.md` y `revision_app.md`. La app no decide ninguna regla: muestra lo que responde `api-mobile` | Cumple |
| Mantenibilidad | Cambiabilidad | RNF-17 | Tablas `configuracion`, `horarios_atencion`, `turnos_ingreso` | `admin.test.js › RF-46 y CA-08`, `› RF-47 y CA-08`, `› RF-48 y CA-08: los parámetros cambian la disponibilidad…`. Observación: el horario del texto de la página de inicio es fijo (`revision_web.md`, observación 1) | Cumple |
| Mantenibilidad | Cambiabilidad | RNF-24 | Git; `backend/schemas/migraciones/` | Historial de Git (un commit por tarea); 23 migraciones `001` a `023`, cada una con su `schema.sql` | Cumple |
| Mantenibilidad | Estabilidad | RNF-33 | — | Resultado de las pruebas (abajo): las cinco suites pasan al cierre de cada bloque, la última vez el 19/12/2026 | Cumple |
| Mantenibilidad | Facilidad de prueba | RNF-19 | `backend/schemas/pruebas`, `backend/api-web/test`, `backend/api-mobile/test`, `frontend/web/src` y `frontend/mobile/src` | `npm test` en las cinco carpetas (abajo) | Cumple |
| Mantenibilidad | Facilidad de prueba | RNF-20 | `.github/workflows/pruebas.yml`: en cada push crea un PostgreSQL 18 temporal, aplica `schema.sql` con `psql` y corre `npm test` de `schemas`, `api-web` y `api-mobile`. Sin despliegue (NA-32) | Primera ejecución en GitHub el 14/12/2026 (Pruebas #1, push del commit `ce35cc3` a `main`): **Success** en 50 s. El trabajo `pruebas` creó la base con `schema.sql` y corrió las tres suites de backend. La versión actual también pasó, el 19/12/2026 (Pruebas #7, commit `70fce14`): **Success** en 61 s | Cumple |
| Mantenibilidad | Cumplimiento | RNF-34 | `api-web` y `api-mobile`; en el frontend, nombres de archivos y clases en inglés, y textos y comentarios en español | Lista de chequeo de convenciones (abajo), revisada en las dos APIs y en la app | Cumple |
| Portabilidad | Adaptabilidad | RNF-21 | `frontend/web`; `frontend/mobile` con `minSdkVersion` 26 (`android/variables.gradle`) | `revision_web.md`: tres roles en Chrome, Edge y Firefox (Firefox de Playwright); después del rediseño, en Chrome y Edge y, en F8, en Firefox 162: 21 pasos de los tres roles sin errores y 54 vistas a 375, 820 y 1366 px sin desbordes. `revision_app.md`: el APK se instala en Android 10 (API 29) y en Android 16 (API 36); el 19/12/2026, con la app actual, el recorrido completo se hizo en Android 16 y en Android 10 (emulador, con el WebView actualizado de la versión 74 a la 133), y lo principal, en un teléfono real con Android 13. Angular 22 necesita un WebView 109 o superior | Cumple |
| Portabilidad | Instalabilidad | RNF-22 | `README.md` (incluida la app y su APK); `.env.example` en `backend/schemas`, `backend/api-web` y `backend/api-mobile`; `schema.sql` | `esquema.test.js › schema.sql crea la base con los datos de la sección 3 del alcance` (cada prueba crea la base desde cero). En F8 se clonó el repositorio en una carpeta vacía y se siguió el README: base, cinco suites (55, 52, 18, 50 y 34 pruebas), las dos APIs, la web y la app en marcha, y una reserva hecha en la web que apareció en la app. El README se completó con lo que faltaba (`mediciones.md`, Instalación) | Cumple |
| Portabilidad | Coexistencia | RNF-23 | Las dos APIs sobre la misma base, con las reglas solo en las rutinas; la web y la app, cada una con la suya | `api-mobile/coexistencia.test.js`: las dos APIs corriendo a la vez (3101 y 3102) dan la misma disponibilidad, la misma reserva y el mismo mensaje y código al rechazar una regla (`› CA-12 y RNF-23`, 2 pruebas) y CP-13. En vivo (`revision_app.md`): `api-web` (3000), `api-mobile` (3001), la web (4200) y la app en el emulador, todas a la vez sobre `sirm`, con el mismo cliente y los mismos datos | Cumple |
| Portabilidad | Reemplazabilidad | RNF-35 | Mismos endpoints del cliente en las dos APIs (secciones 11.1 y 11.2) y las mismas pantallas del cliente en la web y en la app | `api-mobile/coexistencia.test.js › CA-12 y RNF-35: una reserva creada en la app se gestiona desde la web` (creada en `api-mobile`, modificada en `api-web`, cancelada en `api-mobile`). Repetido con las aplicaciones reales (`revision_app.md`) el 13/12 y, con la versión actual, el 19/12 (capturas 05 a 08): RES-20261217-0003 creada en el teléfono, modificada en la web y cancelada en el teléfono; RES-20261219-0003 creada en la web y modificada en el teléfono | Cumple |
| Portabilidad | Cumplimiento | RNF-36 | `README.md`, sección Requisitos | Indica Node.js 24 y PostgreSQL 14 o superior; solo HTTP/JSON, `pg`, Express, Angular, Bootstrap, Ionic y Capacitor, todos gratuitos y estándar | Cumple |

## 9.2 Calidad en uso

Una sola prueba con personas, con el guion de [guion_pruebas_usuarios.md](guion_pruebas_usuarios.md). Se completa cuando el equipo registre los resultados.

| Característica | Métrica | RNF | Prior. | Meta | Evidencia | Estado |
|---|---|---|---|---|---|---|
| Efectividad | Tareas completadas sin ayuda | RNF-37 | S | ≥ 90 % | Resultados de la prueba | Pendiente (personas) |
| Productividad | Tiempo por tarea | RNF-38 | S | RNF-12 y RNF-13 | Resultados de la prueba | Pendiente (personas) |
| Seguridad (de uso) | Errores que dejan datos inválidos | RNF-39 | S | 0 | Revisión de la base después de la prueba | Pendiente (personas) |
| Satisfacción | Encuesta de 1 a 5 | RNF-40 | S | Media ≥ 4 | Encuesta | Pendiente (personas) |

## Listas de chequeo

**RNF-27 — Datos personales (principios de la LOPDP)**
- [x] Solo datos necesarios: nombre, correo, teléfono y la contraseña con hash (`usuarios`); sin cuenta, solo nombre y teléfono (RF-32).
- [x] Acceso por rol y propiedad: CP-15 y CP-16; el personal busca clientes sin ver su correo (`personal.repository.js`).
- [x] Anonimización al eliminar la cuenta: `eliminar_cuenta.test.js › RF-07: sin reservas próximas anonimiza la cuenta y conserva el historial`.
- [x] Sin datos reales: `datos_prueba.sql` usa correos `@sirm.test` y nombres ficticios.
- [x] Correos simulados en una carpeta ignorada por Git (`correos-simulados/`).
- [x] La app guarda en el teléfono solo la sesión (token y los datos de la cuenta) y la borra al cerrar sesión o al eliminar la cuenta.

**RNF-28 — Integridad en la base (`schema.sql`)**
- [x] Llave primaria en todas las tablas: IDENTITY en las de datos; día, clave o fecha en `horarios_atencion`, `configuracion` y `fechas_cerradas`.
- [x] Llaves foráneas entre reservas, usuarios, mesas, zonas, notificaciones y auditoría.
- [x] `CHECK` de personas (1–10), estados, rangos de parámetros y horarios.
- [x] Exclusión `reservas_mesa_sin_solapamiento` (`btree_gist`).
- [x] Correo único sin distinguir mayúsculas (`usuarios_correo_lower_unique`).

**RNF-18 y RNF-34 — Convenciones (sección 13 y `CLAUDE.md`)** — revisado en `api-web`, en `api-mobile` y en `frontend/mobile`
- [x] Capas `routes → controllers → services → repositories → database/connection.js`, un archivo por recurso.
- [x] Módulos ES, sin TypeScript ni ORM; dependencias `express`, `pg`, `dotenv`, `bcrypt`, `jsonwebtoken` y, solo en `api-web`, `node-cron`; solo en `api-mobile`, `cors` (la app no tiene proxy como la web).
- [x] Las dos APIs tienen código propio: `api-mobile` no importa ni comparte archivos con `api-web`; lo único compartido es la base.
- [x] `api-mobile` expone solo la sección 11.2: sin personal, administración, reportes, correos, recordatorios ni migraciones propias.
- [x] Nombres: controladores con verbo, servicios con `Service`, repositorios con `Repository`.
- [x] Respuestas `{ mensaje, recurso }` y `{ mensaje, total, … }`; errores con `responderError`; 500 sin detalle.
- [x] Las reglas de negocio están en las rutinas de la base; la API no las repite. Dos triggers las refuerzan ante cambios hechos a mano: capacidad de la mesa (RN-02) y auditoría solo de inserción (RN-21), probados en `triggers.test.js`.
- [x] Scripts `dev`, `start` y `test`; `.env.example` sin valores.
- [x] En la app: nombres de archivos, clases y variables en inglés, y URL, textos y comentarios en español, como en `frontend/web`.
- [x] La app solo llama a `api-mobile` (sección 11.2): no conoce el puerto 3000 ni ninguna ruta de personal o administración.
- [x] La app no importa código de `frontend/web`: copió los modelos y la lógica del flujo de reserva y los adaptó a componentes Ionic.

## Contraseñas: ISO/IEC 27001 y 27002:2022, y NIST SP 800-63B-4

Es una referencia académica: no significa que el proyecto esté certificado ni que cubra el resto de esas normas. El texto de ISO/IEC 27002 es de pago, por eso se cita el control y no sus frases. El de NIST es público: [sección 3.1.1.2 y 3.2.2](https://pages.nist.gov/800-63-4/sp800-63b/authenticators) y [apéndice A](https://pages.nist.gov/800-63-4/sp800-63b/passwords).

### Controles de ISO/IEC 27001 (Anexo A), con la guía de ISO/IEC 27002

| Control | Qué se aplica | Implementación | Evidencia |
|---|---|---|---|
| **5.17** Información de autenticación | Contraseñas largas; se rechazan las predecibles: restaurante, sistema, dominios, datos de la persona, años, secuencias y relleno repetido | `esPredecible` (`utils/contrasenas-bloqueadas.js`) en las dos APIs: registro, cambio y cuentas del personal | `contrasenas.test.js › Patrones…` (2) y `› Datos de la persona…`; `api.test.js › RNF-01`; `admin.test.js › RF-51` |
| **5.17** Información de autenticación | Al restablecer, una contraseña temporal al azar y distinta para cada persona | `generarContrasenaTemporal` (`crypto.randomInt`); migración 020 | `contrasenas.test.js › RF-59`; `admin.test.js › RF-59` |
| **8.5** Autenticación segura | La contraseña se compara completa; el mismo mensaje si falla el correo o la contraseña; pausa tras 10 incorrectas | `compararContrasena`; `auth.service.js`; `fn_registrar_ingreso` | `contrasenas.test.js › 72 bytes: al comparar no se trunca`; `api.test.js › Registro, ingreso y sesión`; `ingreso.test.js` |
| **8.24** Uso de criptografía | Hash bcrypt con sal y costo 10. Sin pre-hash, porque no se admiten más de 72 bytes | `cifrarContrasena` | `contrasenas.test.js › 72 bytes…` (3); CA-11 |

**Ejemplo:** `Sirm2026/*/*/*/*///*/*` tiene 22 caracteres, pero es una abreviatura, un año y un relleno repetido. Al quitar esas partes quedan menos de 12, y se rechaza. Lo mismo pasa con `Juan2026/*/*/*/*//` o `Maria1990!!!!!!!!!!`.

### Requisitos de NIST SP 800-63B-4

| Requisito | En SIRM | Evidencia | Estado |
|---|---|---|---|
| Mínimo 15 caracteres si es el único factor; cada carácter Unicode cuenta como uno (SHALL) | 12, contados así. Desviación decidida por el equipo, explicada abajo | `contrasenas.test.js › Mínimo` | No cumple |
| No obligar a mezclar tipos de caracteres (SHALL NOT) | Vale una frase en minúsculas | `contrasenas.test.js › Sin reglas de composición` | Cumple |
| Comparar con una lista de bloqueo: comunes, filtradas, nombre del servicio, usuario y derivados (SHALL) | Palabras del sistema, datos de la persona, patrones y unas pocas frases conocidas. Sin contraseñas filtradas | `contrasenas.test.js › Patrones…`, `› Datos de la persona…` | Parcial |
| Comparar la contraseña entera, no palabras sueltas (SHALL) | Mencionar una palabra no basta para rechazarla: se descuenta y se mide el resto | `contrasenas.test.js › Una frase larga…` | Cumple |
| Explicar el rechazo y orientar (SHALL) | Un mensaje por motivo y un consejo debajo del campo | `api.test.js › RNF-01`; `password-input.spec.ts` (web y app) | Cumple |
| Verificarla completa, sin truncar (SHALL) | Más de 72 bytes se rechaza, también al ingresar | `contrasenas.test.js › 72 bytes: al comparar no se trunca` | Cumple |
| Guardarla con sal y un hash adecuado (SHALL) | bcrypt | CA-11 | Cumple |
| Limitar los intentos: inhabilitar la contraseña tras 100 fallos seguidos como máximo (SHALL) | Pausa de 15 min cada 10 fallos, sin bloqueo definitivo: cualquiera podría usarlo para dejar sin acceso al administrador | `ingreso.test.js`; `coexistencia.test.js › RNF-41` | Parcial |
| Permitir gestores de contraseñas (SHALL) y pegar (SHOULD) | Campos con `autocomplete` y sin `maxlength` | `password-input.spec.ts` | Cumple |
| No pedir cambios periódicos, pistas ni preguntas secretas (SHALL NOT) | No existen | Revisión de las pantallas | Cumple |
| Canal protegido, como HTTPS (SHALL) | Todo corre en local por HTTP; no se despliega | Alcance, sección 5 | No aplica a la demo |
| Admitir al menos 64 caracteres (SHOULD) | 72 sin tildes; con muchas tildes, ñ o emojis caben menos | `contrasenas.test.js › 72 bytes: se cuentan bytes UTF-8` | Parcial |
| Normalizar Unicode a NFC (SHOULD) | Al guardar y al comparar | `contrasenas.test.js › Unicode` | Cumple |
| Ver lo escrito (SHOULD) | Botón del ojo | `password-input.spec.ts` | Cumple |
| Clave secreta adicional en el servidor (SHOULD) | No se usa | — | No |

**Desviación: mínimo de 12 caracteres en lugar de 15**
- **Motivo:** el equipo consideró que 15 caracteres son muchos para escribirlos, sobre todo en la app del teléfono. El sistema no maneja pagos (NA-01).
- **Qué la compensa:** se rechazan las contraseñas predecibles, el ingreso se pausa tras 10 incorrectas y el hash es bcrypt.
- **Riesgo que queda:** si alguien copiara la base, una contraseña de 12 resiste menos que una de 15. Se acepta porque es un proyecto académico con datos ficticios.
- **Para cumplir del todo:** subir a 15 el mínimo en `contrasenas.js` de las dos APIs y en `password-rules.ts` de la web y de la app. La alternativa es añadir un segundo factor, con el que NIST admite 8; está fuera del alcance (NA-29).
- ISO/IEC 27001 no fija un número de caracteres.

**Límites conocidos**
- La contraseña temporal viaja en texto en el correo (RF-59), y sirve hasta que la persona la cambie. Aquí el correo es un archivo local, ignorado por Git; con correo real convendría un enlace de un solo uso. No se guarda en la base.
- No se obliga a cambiar la contraseña temporal al ingresar (RF-59): el administrador pide a la persona que la cambie.
- Los nombres de otras personas no están en una lista; se rechazan porque un nombre con un año y un relleno repetido se queda corto. Un nombre largo o un relleno variado pueden llegar a 12 y pasar, como `Guillermina2026****`.
- La pausa solo existe en cuentas reales, así que deja saber que un correo está registrado. El registro ya lo dice al avisar de un correo repetido.
- El límite es para el ingreso. Cambiar la contraseña exige una sesión abierta y no cuenta intentos.
- Las cuentas de `datos_prueba.sql` conservan `Sirm2026*`, que no se acepta para cuentas nuevas. Son ficticias y solo existen en la base local.

## Matriz RF → prueba (RNF-25)

Plataforma: **W** = web, **W+M** = web y móvil. Las pruebas de `api-mobile` se citan con el prefijo `api-mobile/` y las de la app, con `mobile/`. Donde dice "emulador", la comprobación está en [revision_app.md](revision_app.md).

| RF | Prior. | Plat. | Prueba o paso que lo verifica | Estado |
|---|---|---|---|---|
| RF-01 | M | W+M | `api.test.js › Registro, ingreso y sesión (RF-01, RF-03, CA-11)`; `auth.service.spec.ts › creates an account…`; `api-mobile/api.test.js › Ciclo completo del cliente`; `api-mobile/api.test.js › RNF-03` (contraseña fuerte); `mobile/password-input.spec.ts`; emulador: pantalla "Crear cuenta"; `contrasenas.test.js` y `api.test.js › RNF-01` en las dos APIs (12 caracteres, 72 y 73 bytes, patrones y datos personales, ingreso sin truncar) | Cumple |
| RF-02 | M | W+M | `api.test.js › CP-26: correo repetido con otras mayúsculas…`; `api-mobile/api.test.js › RNF-03` (CP-26 en la API móvil); `mobile/sign-in-page.spec.ts` (la app muestra el mensaje de la API) | Cumple |
| RF-03 | M | W+M | `api.test.js › Registro, ingreso y sesión…`; `auth.service.spec.ts › adds the bearer token… and clears it on logout`; `api-mobile/api.test.js › Ciclo completo del cliente`; `mobile/auth.service.spec.ts` (3); `mobile/sign-in-page.spec.ts`; emulador | Cumple |
| RF-04 | M | W+M | `api.test.js › CP-15` (2); `admin.test.js › CP-16`; `personal.test.js › Solo entran personal y administrador`; `sign-in-page.spec.ts › does not return a user to a page outside their role…`; `api-mobile/api.test.js › CP-17` y `› CP-15`; `mobile/sign-in-page.spec.ts › shows the message of the API when the account is not a customer`; `core/auth/customer.guard.ts` | Cumple |
| RF-05 | S | W+M | `api.test.js › Perfil y contraseña (RF-05, RF-06)`; `api-mobile/api.test.js › Ciclo completo del cliente`; `mobile/profile-page.spec.ts › shows the account and saves the new name and phone` | Cumple |
| RF-06 | C | W+M | `api.test.js › Perfil y contraseña (RF-05, RF-06)`; `api-mobile/api.test.js › Ciclo completo del cliente`; `api-mobile/api.test.js › RNF-03`; `mobile/profile-page.spec.ts › does not send a weak password`; `contrasenas.test.js` y `api.test.js › RNF-01` en las dos APIs (12 caracteres, 72 y 73 bytes, patrones y datos personales, ingreso sin truncar) | Cumple |
| RF-07 | C | W+M | `eliminar_cuenta.test.js` (3 casos); `api.test.js › Eliminar la cuenta (RF-07)`; `api-mobile/api.test.js › RF-07: con una reserva próxima la cuenta no se elimina`; `mobile/profile-page.spec.ts` (3: aceptado, rechazado y con reservas próximas) | Cumple |
| RF-08 | M | W+M | `api.test.js › Disponibilidad (RF-08, RF-11 a RF-13)`; `reservation-page.spec.ts › starts with the search of the home page…`; `api-mobile/api.test.js › Ciclo completo del cliente`; `api-mobile/coexistencia.test.js › CA-12 y RNF-23` (misma disponibilidad en las dos APIs); `mobile/reservation-page.spec.ts`; `mobile/reservations.service.spec.ts`; emulador | Cumple |
| RF-09 | M | W+M | `disponibilidad.test.js` (CP-02, CP-05 a CP-09, RN-04, RN-06, RN-17); `admin.test.js › RF-46 y CA-08`, `› RF-47 y CA-08`, `› RF-48 y CA-08`; `mobile/reservation-page.spec.ts` (la app solo muestra lo que devuelve la base); emulador: 12:00–15:30 y 18:00–20:30 | Cumple |
| RF-10 | M | W+M | `disponibilidad.test.js › RF-10: ofrece horarios cada 30 minutos dentro de los turnos`; Emulador: los horarios llegaron cada 30 minutos (captura 03) | Cumple |
| RF-11 | S | W+M | `disponibilidad.test.js › CP-02`; `reservation-page.spec.ts › suggests the other zone and changes it only when the customer picks…`; `api-mobile/api.test.js › Ciclo completo del cliente` (informa la otra zona); `mobile/reservation-page.spec.ts › suggests the other zone without changing the one asked for` | Cumple |
| RF-12 | M | W+M | `disponibilidad.test.js › CP-05`, `› CP-09`, `› RN-17 (base de CP-22)`; El calendario de la app no deja elegir días pasados (`[min]`) | Cumple |
| RF-13 | M | W+M | `crear_reserva.test.js › CP-04`; `api.test.js › Disponibilidad (RF-08, RF-11 a RF-13)`; `api-mobile/api.test.js › RNF-03`; `mobile/reservation-page.spec.ts › shows the message of the API when the party is too big` | Cumple |
| RF-14 | M | W+M | `crear_reserva.test.js › CP-01`; `api.test.js › Ciclo de la reserva… (CA-01)`; `crear_reserva.test.js › RN-16 y RN-23` (observaciones ≤ 200); `api-mobile/api.test.js › Ciclo completo del cliente`; `mobile/reservation-page.spec.ts › creates the reservation in 3 steps…`; emulador (RES-20261217-0003) | Cumple |
| RF-15 | M | W+M | `crear_reserva.test.js › CP-01` (2 casos); Emulador: 4 personas → mesa 7 (la menor suficiente libre) | Cumple |
| RF-16 | M | W+M | `crear_reserva.test.js › CP-01: confirmada… y código único`; `api.test.js › Ciclo de la reserva`; `api-mobile/api.test.js › Ciclo completo del cliente` (nace confirmada con su código); `mobile/reservation-page.spec.ts`; emulador: nace Confirmada con su código | Cumple |
| RF-17 | M | W+M | `reservation-page.spec.ts › creates the reservation and shows what the API saved`; `mobile/reservation-page.spec.ts`; emulador (captura 05) | Cumple |
| RF-18 | M | W+M | `api.test.js › Ciclo de la reserva` (`/mias` con `proxima`); `my-reservations-page.spec.ts › separates upcoming and past reservations…`; `api-mobile/api.test.js › Ciclo completo del cliente`; `mobile/my-reservations-page.spec.ts › separates upcoming reservations from the history`; emulador | Cumple |
| RF-19 | M | W+M | `api.test.js › Ciclo de la reserva`; `api.test.js › CP-15: un cliente no ve… la reserva de otro`; `api-mobile/api.test.js › Ciclo completo del cliente`; `api-mobile/api.test.js › CP-15`; Página de detalle de la app; emulador | Cumple |
| RF-20 | M | W+M | `modificar_cancelar.test.js › CP-12`, `› RF-20`; `edit-reservation-page.spec.ts` (2); `api-mobile/api.test.js › Ciclo completo del cliente`; `mobile/edit-reservation-page.spec.ts` (2); emulador (RES-20261219-0003 a las 13:00) | Cumple |
| RF-21 | M | W+M | `modificar_cancelar.test.js › CP-11` (2); `my-reservations-page.spec.ts › … cancels after confirming`; `api-mobile/api.test.js › Ciclo completo del cliente`; `mobile/my-reservations-page.spec.ts` (3); emulador, con el diálogo de Ionic | Cumple |
| RF-22 | S | W+M | `crear_reserva.test.js › RN-25: el cliente no tiene dos reservas solapadas`; La app no lo repite: lo rechaza la base y la app muestra su mensaje | Cumple |
| RF-23 | M | W+M | `crear_reserva.test.js › CP-14`, `› RN-11`; `api-mobile/coexistencia.test.js › CA-12 y RNF-23` (la cuarta reserva: 409 con el mismo mensaje en las dos APIs); Igual que RF-22 | Cumple |
| RF-24 | M | W+M | `reservation-page.spec.ts › creates the reservation…`; `edit-reservation-page.spec.ts › … shows the error of the API`; navegador (`revision_web.md`); `mobile/reservation-page.spec.ts`; emulador: confirmación, aviso de cancelación y errores de la API | Cumple |
| RF-25 | M | W+M | `crear_reserva.test.js › RF-25, RF-27 y RN-21`; `api.test.js › Notificaciones (RF-25, RF-26)`; `api-mobile/api.test.js › Ciclo completo del cliente` (notificación al crear y al modificar); `mobile/notifications-page.spec.ts`; emulador (captura 07): avisos de crear y modificar | Cumple |
| RF-26 | M | W+M | `api.test.js › Notificaciones (RF-25, RF-26)`; `api.test.js › CP-15` (notificación ajena: 404); `api-mobile/api.test.js › Ciclo completo del cliente`; `api-mobile/api.test.js › CP-15`; `mobile/notifications-page.spec.ts › marks a notification as read and reads the list again`; emulador | Cumple |
| RF-27 | S | Correo | `correos.test.js › CA-09: crear, modificar y cancelar generan su correo…` | Cumple |
| RF-28 | S | Correo | `correos.test.js › CA-09` | Cumple |
| RF-29 | S | Correo | `esquema.test.js › RF-29` (2); `correos.test.js › CP-24`, `› RF-29: cancelar desde el enlace respeta el plazo de 2 horas`; `reminder-page.spec.ts` (2) | Cumple |
| RF-30 | S | — | `correos.test.js › CP-23` | Cumple |
| RF-31 | M | W | `personal.test.js › CA-07: ver el día…` (orden por hora y mesa) | Cumple |
| RF-32 | M | W | `personal.test.js › CP-18`, `› RF-32`, `› Al registrar…`; `new-reservation-page.spec.ts` (2) | Cumple |
| RF-33 | M | W | `personal.test.js › CA-07` (Pendiente → Confirmada); `correos.test.js › CP-24` | Cumple |
| RF-34 | M | W | `personal.test.js › RF-34: modifica y cancela sin límite de tiempo; cancelar exige motivo`; `staff-reservations-page.spec.ts › asks for a reason before cancelling…` | Cumple |
| RF-35 | M | W | `personal.test.js › CA-07` (Completada); `estados.test.js › RN-18` | Cumple |
| RF-36 | M | W | `estados.test.js › CP-19`, `› 7.1: transiciones y correcciones…`; `personal.test.js › CP-19` | Cumple |
| RF-37 | S | W | `modificar_cancelar.test.js › RF-37`; `personal.test.js › RF-37`; `staff-reservations-page.spec.ts › moves the reservation to one of the free tables` | Cumple |
| RF-38 | S | W | `esquema.test.js › Base de CP-20`; `personal.test.js › CP-20`; `staff-reservations-page.spec.ts › shows the no-show alert… (CP-20)` | Cumple |
| RF-39 | M | W | `personal.test.js › RF-39: filtros por estado, zona y cliente`; `staff-reservations-page.spec.ts` (2) | Cumple |
| RF-40 | S | W | `personal.test.js › CA-07` (`resumen-dia`); `esquema.test.js › Listados, resumen y auditoría` | Cumple |
| RF-41 | C | W | `administracion.test.js › RF-41`; `reportes.test.js › RF-41`; `table-grid-page.spec.ts › … (RF-41)` | Cumple |
| RF-42 | M | W | `admin.test.js › RF-42 y CA-08`; `administracion.test.js › RF-42`; `admin-tables-page.spec.ts › creates a table… (RF-42)` | Cumple |
| RF-43 | M | W | `admin.test.js › CP-21`; `disponibilidad.test.js › RN-17` (mesa inactiva sin reservas) | Cumple |
| RF-44 | M | W | `admin.test.js › CP-21`; `admin-tables-page.spec.ts › shows why a table with reservations cannot be deleted (CP-21)` | Cumple |
| RF-45 | S | W | `administracion.test.js › RF-45`; `admin.test.js › CP-21`, `› RF-49`; `admin-closures-page.spec.ts › warns before closing a date… (RF-45)` | Cumple |
| RF-46 | M | W | `admin.test.js › RF-46 y CA-08`; `admin-settings-page.spec.ts › … (RF-46)` | Cumple |
| RF-47 | S | W | `admin.test.js › RF-47 y CA-08`; `admin-settings-page.spec.ts › … (RF-47)` | Cumple |
| RF-48 | S | W | `admin.test.js › RF-48 y CA-08`; `administracion.test.js › RF-48`; `triggers.test.js › La fecha de actualización de un parámetro cambia sola`; `admin-settings-page.spec.ts › … (RF-48)` | Cumple |
| RF-49 | S | W | `admin.test.js › RF-49` | Cumple |
| RF-50 | S | W | `admin.test.js › CP-22`; `admin-closures-page.spec.ts › blocks the whole restaurant… (CP-22)` | Cumple |
| RF-51 | S | W | `admin.test.js › RF-51` | Cumple |
| RF-52 | C | W | `admin.test.js › RF-52`; `api.test.js › Una cuenta desactivada no ingresa ni usa su token` | Cumple |
| RF-53 | S | W | `reportes.test.js › RF-53`; `esquema.test.js › Reportes: los totales coinciden…` | Cumple |
| RF-54 | S | W | `reportes.test.js › RF-54`; `administracion.test.js › RF-54` | Cumple |
| RF-55 | S | W | `reportes.test.js › RF-55 y RF-56` | Cumple |
| RF-56 | C | W | `reportes.test.js › RF-55 y RF-56` | Cumple |
| RF-57 | M | W+M | `crear_reserva.test.js › RF-25, RF-27 y RN-21`; `triggers.test.js › RN-21: la auditoría no se modifica ni se elimina`; `reportes.test.js › RF-57, RF-58 y CP-25`; `correos.test.js › CP-24`. Las dos APIs llaman a las mismas rutinas, que auditan; La app llama a las mismas rutinas, que auditan | Cumple |
| RF-58 | S | W | `reportes.test.js › RF-57, RF-58 y CP-25`; `admin-audit-page.spec.ts › … (RF-58)` | Cumple |
| RF-59 | S | W | `admin.test.js › RF-59` (cliente y personal entran con su contraseña temporal, distinta para cada uno y guardada con hash; el administrador, una cuenta eliminada o un rol que no es administrador no pueden; a cada una le llega la suya por correo simulado y no queda en `notificaciones`) y `› RF-59: si el correo no se puede escribir…`; `password-notice.spec.ts` (3: copiar, navegador sin permiso y correo fallido); `admin-customers-page.spec.ts › … (RF-59)` (2) y `admin-staff-page.spec.ts › … (RF-59)`; `contrasenas.test.js › RF-59` (la temporal cumple la regla y no se repite) | Cumple |
| RF-60 | S | W | `administracion.test.js › RF-60 y RN-26`, `› RN-26` (2 pruebas); `admin.test.js › CP-28`; `staff-reservations-page.spec.ts › warns about reservations on tables out of service… (RF-60)`; `admin-overview-page.spec.ts`; navegador en `revision_web.md` | Cumple |
| RF-61 | C | W+M | `menu-page.spec.ts` (2) y `place-photos.spec.ts`; `mobile/menu-page.spec.ts` y `mobile/place-photos.spec.ts`; navegador en `revision_web.md` y emulador en `revision_app.md` (capturas 09 a 11) | Cumple |

## Brechas

**Cerradas en el cierre documental (alcance 4.21, 19 de diciembre de 2026)**
1. Especificación de requisitos, historias de usuario, casos de uso en UML, diagramas de clases y de secuencia, casos CP-29 a CP-48, registro de cambios y matriz integral.
2. RF-61: las páginas informativas ya tienen un requisito.
3. RNF-33: las cinco suites se repitieron y pasan.

**Cerradas el 19 de diciembre de 2026**
1. E-06, E-07 y E-08: casos de uso, modelo de datos (comparado con la base, sin diferencias), arquitectura y wireframes de la web y de la app.
2. RNF-10: respaldo y restauración repetidos con la base actual.
3. RNF-30: Lighthouse también en las 6 páginas de contenido, y corregido el contraste de un texto en `/personal` (de 96 a 100).
4. CA-01 y CA-12: recorrido de la app actual en Android, con capturas nuevas (`revision_app.md`).
5. RNF-09: prueba manual con PostgreSQL detenido, en las dos APIs y en la web. Después se cambió el mensaje, que antes decía "Error al verificar la sesión".
6. RNF-21: recorrido de la app en Android 10, con el WebView actualizado, y en un teléfono real con Android 13.
7. RNF-29, RNF-39 y RNF-40: el guion de la prueba con personas ya incluye la encuesta, las consultas a la base y la tabla de resultados. Los resultados siguen pendientes.

**Cerradas en el bloque F8**
1. RNF-10: respaldo y restauración probados y documentados (`respaldo.md`).
2. RNF-16 y RNF-31: CP-27 con las dos APIs, también a la vez como procesos aparte, y la memoria de cada una (`mediciones.md`; `rendimiento.test.js` en las dos APIs).
3. RNF-32: `EXPLAIN` de las búsquedas frecuentes y prueba automática de que usan sus índices.
4. RNF-30: Lighthouse de Accesibilidad con 100 en las 20 páginas principales de la web.
5. RNF-21 (web): recorrido de los tres roles en Firefox después del rediseño.
6. RNF-22: instalación desde cero siguiendo el README, con el README corregido.
7. RNF-20: GitHub Actions corre las pruebas en cada push; la primera ejecución (`ce35cc3`) terminó en verde.
8. E-11 y CA-13: manual de usuario y guion de la demo, ensayado contra `sirm_pruebas`.

**Cerradas en el bloque F7**
1. RNF-25 y los RF del cliente marcados W+M: ya existe la app, con pruebas unitarias y el recorrido en el emulador.
2. RNF-11: reservar desde la app toma 3 pasos desde el ingreso.
3. RNF-23 y RNF-35 con las aplicaciones reales: la web y la app funcionando a la vez sobre la misma base, con la misma reserva gestionada desde las dos (CA-01 y CA-12).
4. RNF-26: la app usa el contrato de la sección 11.2, comprobado en `mobile/reservations.service.spec.ts` y en vivo.
5. RNF-29 (la parte del diseño): la app usa la misma paleta y la misma letra que la web, con componentes Ionic. Queda solo la encuesta.
6. RNF-01, 03, 05, 06, 15, 18, 19, 27, 34 y 36: lo que en el bloque anterior quedó marcado *(app)* ya está comprobado en la app.

**Cerradas en el bloque F6**
1. RNF-04 y CP-17: `api-mobile` rechaza a las cuentas de personal y administrador al ingresar, y su token no sirve en ninguna ruta (`api-mobile/api.test.js › CP-17`).
2. RNF-05: el token de la app dura 7 días y uno vencido responde 401 (`api-mobile/api.test.js › RNF-05`).
3. RNF-07 y CA-02: CP-13 ya se prueba con las dos APIs corriendo a la vez, no solo con dos conexiones a la base (`api-mobile/coexistencia.test.js`).
4. RNF-08: las tres suites de backend pasan, ahora incluida `api-mobile`.
5. RNF-23, RNF-35 y CA-12 (parte de las APIs): la misma operación da el mismo resultado en las dos, y una reserva creada en una se gestiona en la otra.
6. RNF-31: `api-mobile` también declara `max: 10` a la vista en `connection.js`.

**Cerradas en el bloque anterior**
1. RNF-05: el vencimiento del token de la web solo estaba revisado en el código. Lo prueba `api.test.js › RNF-05`.
2. RNF-06 y RNF-09: no había prueba del 500 genérico. `errores.test.js` cubre un error inesperado, la base caída y la traducción de las reglas.
3. RNF-31: el máximo de 10 conexiones era el valor por defecto de `pg`; quedó escrito en `connection.js`.
4. RNF-15 y RNF-30: revisados los mensajes de la base y las etiquetas de los formularios; no faltaba nada.

**Pendientes**
| Brecha | RNF | Cuándo |
|---|---|---|
| Prueba con personas y encuesta, con `guion_pruebas_usuarios.md` | RNF-12, 13, 29, 37–40 | Cuando el equipo la haga |
| El horario del texto de inicio es fijo (`revision_web.md`, observación 1) | RNF-17 | Fuera del alcance: requiere una ruta pública nueva |

## Resultado de las pruebas

**Última ejecución (19 de diciembre de 2026).** Las cinco se ejecutaron otra vez al cerrar la documentación (alcance 4.21), sin cambios en el código:

| Carpeta | Comando | Resultado |
|---|---|---|
| `backend/schemas` | `npm test` | 62 pruebas, todas pasan |
| `backend/api-web` | `npm test` | 74 pruebas, todas pasan |
| `backend/api-mobile` | `npm test` | 35 pruebas, todas pasan |
| `frontend/web` | `npm test -- --watch=false` | 79 pruebas en 26 archivos, todas pasan |
| `frontend/mobile` | `npm test -- --watch=false` | 43 pruebas en 11 archivos, todas pasan |

Ejecuciones anteriores:

**Revisión de las contraseñas (19 de diciembre de 2026):** `schemas` 56, `api-web` 71, `api-mobile` 34, `frontend/web` 73 y `frontend/mobile` 43; todas pasan. La migración 021 sobre la base anterior y el `schema.sql` nuevo dan las mismas columnas, restricciones, índices, rutinas y parámetros.

**Procedimientos y triggers (19 de diciembre de 2026, migración 022):** `schemas` 59 (3 nuevas, `triggers.test.js`), `api-web` 71 y `api-mobile` 34; todas pasan. `sp_editar_mesa` y `sp_eliminar_cuenta` son procedimientos y hay 4 triggers. La migración 022 sobre la base anterior con los datos de prueba y el `schema.sql` nuevo dan las mismas rutinas y triggers. Las aplicaciones web y móvil no cambian.

**Reservas en mesas fuera de servicio (19 de diciembre de 2026, migración 023):** `schemas` 62, `api-web` 72, `api-mobile` 34 y `frontend/web` 76; todas pasan. La migración 023 sobre la base anterior y el `schema.sql` nuevo dan las mismas rutinas y triggers. La app móvil no cambia.

**Al cierre de F8:**

| Carpeta | Comando | Resultado |
|---|---|---|
| `backend/schemas` | `npm test` | 55 pruebas, 55 pasan (nueva: RNF-32) |
| `backend/api-web` | `npm test` | 52 pruebas, 52 pasan (CP-27 mide además la memoria) |
| `backend/api-mobile` | `npm test` | 18 pruebas, 18 pasan (nueva: CP-27 en la API móvil) |
| `frontend/web` | `npm test -- --watch=false` | 50 pruebas en 17 archivos, todas pasan |
| `frontend/mobile` | `npm test -- --watch=false` | 34 pruebas en 9 archivos, todas pasan |
