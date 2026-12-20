# Pruebas y resultados (E-10)

Casos de prueba de SIRM con su resultado. Última ejecución: 20 de diciembre de 2026. La calidad según ISO/IEC 9126 está en [trazabilidad_iso9126.md](trazabilidad_iso9126.md).

## Resumen de la ejecución

| Suite | Qué prueba | Comando | Pruebas | Fallos |
|---|---|---|---|---|
| `backend/schemas` | Reglas de negocio en la base | `npm test` | 62 | 0 |
| `backend/api-web` | API web, con sus roles y correos | `npm test` | 74 | 0 |
| `backend/api-mobile` | API móvil, y las dos API a la vez | `npm test` | 35 | 0 |
| `frontend/web` | Pantallas y servicios de la web | `npm test -- --watch=false` | 79 | 0 |
| `frontend/mobile` | Pantallas y servicios de la app | `npm test -- --watch=false` | 43 | 0 |
| **Total** | | | **293** | **0** |

**Cómo se hicieron**
- Las pruebas de la base y de las API usan una base aparte, `sirm_pruebas`, que se crea de cero en cada ejecución.
- Las pruebas de reglas usan un reloj fijo, para que el resultado no dependa del día. Por eso algunos códigos llevan fechas de 2027.
- Además de las automáticas, se recorrieron las pantallas en el navegador ([revision_web.md](revision_web.md)) y en Android ([revision_app.md](revision_app.md)).
- Falta la prueba con personas ([guion_pruebas_usuarios.md](guion_pruebas_usuarios.md)).

**Estado:** "Aprobada" quiere decir que el resultado obtenido es el esperado.

## Casos del alcance (CP-01 a CP-28)

| ID prueba | Requisito | Plataforma | Condición | Acción | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|---|---|
| CP-01 | RF-14, RF-15, RF-16 | Web y Móvil | Hay mesas de 4 libres | Reservar para 4 personas | Confirmada, en la mesa más pequeña en la que caben, con código único | Confirmada en una mesa de 4, con los códigos `RES-20270311-0001` y `-0002` para dos reservas seguidas | Aprobada |
| CP-02 | RF-08, RF-09, RF-11 | Web y Móvil | Las 4 mesas de 4 de Interior están ocupadas a las 19:00 | Buscar y reservar para 4 en Interior a las 19:00 | Esa hora no se ofrece en Interior y se indica la otra zona | 19:00 no aparece en Interior, sí en Terraza; reservar se rechaza con RN-01 | Aprobada |
| CP-03 | RNF-07 | Compartido/Backend | La única mesa apta está ocupada en parte del intervalo | Reservar un horario que se cruza | Rechazo | Rechazada; no se crea una segunda reserva | Aprobada |
| CP-04 | RF-13, RF-32, RNF-15 | Web y Móvil | Grupo de 11 personas | Reservar como cliente y como personal | Rechazo con el máximo de 10 | Rechazada en los dos casos, con el mensaje del máximo y de contactar al restaurante | Aprobada |
| CP-05 | RF-12 | Web y Móvil | El día elegido es lunes | Buscar y reservar | Rechazo: el restaurante no atiende | "El restaurante no atiende los lunes." al buscar y al reservar | Aprobada |
| CP-06 | RF-08, RF-09 | Web y Móvil | El local cierra a las 22:00 | Buscar y reservar para 4 a las 20:30 y a las 21:00 | 20:30 aceptada; 21:00 no ofrecida | 20:30 se ofrece y termina a las 22:00; 21:00 se rechaza | Aprobada |
| CP-07 | RF-08, RF-09 | Web y Móvil | Turno de grupos de 7 a 10 personas | Buscar para 8 personas | La última hora es 20:00 | La última hora ofrecida es 20:00; 20:30 se rechaza | Aprobada |
| CP-08 | RF-12 | Web y Móvil | Hora entre el almuerzo y la cena | Reservar a las 16:00 | Rechazo: fuera de turno | 16:00 no se ofrece y reservar se rechaza | Aprobada |
| CP-09 | RF-12 | Web y Móvil | Fecha pasada, o faltan menos de 2 horas | Reservar | Rechazo | Rechazada en los dos casos con RN-05 | Aprobada |
| CP-10 | RF-15 | Compartido/Backend | Grupos de 6 y de 7 personas | Reservar | Duración de 90 y de 120 minutos | 90 y 120 minutos | Aprobada |
| CP-11 | RF-21, RF-34 | Web y Móvil | Una reserva empieza en 3 horas y otra en 1 hora | El cliente cancela las dos; el personal cancela la segunda | Primera aceptada, segunda rechazada; el personal sí puede | A 3 horas, Cancelada; a 1 hora, rechazada con RN-08; el personal la cancela con motivo | Aprobada |
| CP-12 | RF-20, RNF-08 | Web y Móvil | Hay un horario con mesa y otro sin mesa | Modificar la reserva a cada uno | Primera actualizada; en la segunda, la original intacta | Se actualiza con mesa; sin mesa se rechaza y la reserva queda igual | Aprobada |
| CP-13 | RNF-07, RNF-08, RNF-23, RNF-28 | Web y Móvil | Queda una sola mesa apta | Dos clientes la piden a la vez, uno por cada API | Una reserva creada; la otra recibe 409 | Una responde 201 y la otra 409, con las dos API en marcha. Con 10 solicitudes simultáneas también queda una sola | Aprobada |
| CP-14 | RF-23 | Web y Móvil | El cliente tiene 3 reservas activas | Pedir la cuarta | Rechazo por el límite de 3 | Rechazada con RN-11; mismo mensaje y 409 en las dos API | Aprobada |
| CP-15 | RF-04, RF-19, RNF-04, RNF-06, RNF-27 | Web y Móvil | Hay una reserva de otro cliente | Verla, cambiarla, cancelarla y entrar a `/api/admin` | 403 o 404 | 404 para la reserva ajena y 403 para la ruta de otro rol. En `api-mobile`, `/api/admin` no existe (404) | Aprobada |
| CP-16 | RF-04, RF-58, RNF-04, RNF-06 | Web | Sesión del personal | Entrar a la configuración, los reportes y la auditoría | 403 | 403 en todas | Aprobada |
| CP-17 | RF-04, RNF-04, RNF-06 | Móvil | Cuentas de personal y de administrador | Ingresar en la app y usar su token en cada ruta | Rechazo | 403 "Esta aplicación es solo para clientes. Usa la página web"; su token recibe 403 en todas las rutas | Aprobada |
| CP-18 | RF-25, RF-32 | Web | Alguien llama y no tiene cuenta | El personal registra la reserva con nombre y teléfono | Pendiente, sin notificaciones | Pendiente, con el nombre y el teléfono; 0 notificaciones | Aprobada |
| CP-19 | RF-36 | Web | La hora de la reserva ya pasó | Marcar "No asistió" a los 10 y a los 16 minutos | Primera rechazada; segunda aceptada | A los 10 se rechaza con RN-13; a los 16 se acepta | Aprobada |
| CP-20 | RF-38 | Web | Un cliente tiene 3 inasistencias en 90 días | Ver las alertas | Alerta visible; el cliente sigue activo | Aparece en la alerta y puede ingresar | Aprobada |
| CP-21 | RF-43, RF-44, RF-45 | Web | La mesa tiene reservas futuras | Desactivarla y luego eliminarla | Advertencia; eliminación rechazada | 409 con la cantidad; al confirmar se desactiva; eliminar responde 409 | Aprobada |
| CP-22 | RF-09, RF-12, RF-50 | Web | Hay horarios en la fecha | Bloquear la fecha completa | Sin disponibilidad ese día | Sin horarios. Bloquear solo unas horas o una mesa quita solo esa parte | Aprobada |
| CP-23 | RF-27, RF-28, RF-30, RNF-09 | Compartido/Backend | La carpeta de correos no se puede escribir | Crear una reserva | Reserva creada; notificación `fallida` con reintento | La reserva existe; el correo queda `fallida` y se genera al reintentar | Aprobada |
| CP-24 | RF-29 | Web | Reserva Pendiente con recordatorio | Confirmar desde el enlace | Confirmada y auditada | Pasa a Confirmada y la auditoría guarda al cliente como autor | Aprobada |
| CP-25 | RF-57, RF-58 | Web | Hay una reserva | Modificarla y consultar la auditoría | Valor anterior y nuevo | Aparece la acción con los dos valores y quién la hizo | Aprobada |
| CP-26 | RF-02, RNF-03, RNF-15 | Web y Móvil | El correo ya está registrado | Registrarlo con otras mayúsculas | Rechazo con mensaje claro | 409 "Ya existe una cuenta con ese correo" | Aprobada |
| CP-27 | RNF-16, RNF-31 | Web y Móvil | 10 usuarios a la vez y unas 100 reservas | 200 consultas de disponibilidad | 2 segundos o menos en el 95 % | 95 % entre 21 y 53 ms, según la medición, y menos de 90 MB de memoria ([mediciones.md](mediciones.md)) | Aprobada |
| CP-28 | RF-37, RF-60 | Web | Una mesa con una reserva futura | Desactivarla y cambiar la reserva de mesa | Aparece en el aviso con el motivo; al cambiarla, desaparece | Aparece con el motivo y deja de aparecer después del cambio | Aprobada |

## Casos añadidos (CP-29 a CP-48)

Las pruebas automáticas ya existían, pero sin un número de caso. Los CP-29 a CP-44 cubren los requisitos de prioridad M que no tenían uno. Los CP-45 a CP-48 cubren la pausa del ingreso, la igualdad entre la web y la app, la base detenida y las páginas informativas.

| ID prueba | Requisito | Plataforma | Condición | Acción | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|---|---|
| CP-29 | RF-01, RNF-01 | Web y Móvil | El correo no está registrado | Crear una cuenta con datos válidos e ingresar | Cuenta creada y contraseña guardada con hash | 201; en la base hay un hash bcrypt (`$2b$10$`) y la API no lo devuelve | Aprobada |
| CP-30 | RF-01, RNF-01, RNF-03 | Web y Móvil | Contraseñas de 11 y 12 caracteres, de 72 y 73 bytes, y predecibles | Crear la cuenta con cada una | Solo se aceptan la de 12 y la de 72 bytes que no son predecibles | 11 caracteres, 73 bytes y las predecibles responden 400 con su motivo | Aprobada |
| CP-31 | RF-03, RNF-05 | Web y Móvil | Cuenta activa; además, un token vencido | Ingresar, salir y usar el token vencido | Sesión abierta, sesión cerrada y 401 | Se recibe un token; al salir se borra; el vencido responde 401 y vuelve al ingreso | Aprobada |
| CP-32 | RF-10 | Web y Móvil | Un jueves sin reservas | Buscar para 2 personas | Horas cada 30 minutos, dentro de los turnos | 14 horas: de 12:00 a 15:30 y de 18:00 a 20:30 | Aprobada |
| CP-33 | RF-17, RF-24, RNF-11 | Web y Móvil | El cliente eligió una hora | Confirmar la reserva en la pantalla | Se ve lo que guardó la base, en 4 pasos o menos | La web y la app muestran el código, la mesa y el estado de la respuesta. 3 pasos en la app y 4 en la web | Aprobada |
| CP-34 | RF-18 | Web y Móvil | El cliente tiene reservas futuras y pasadas | Abrir Mis reservas | Próximas separadas del historial | Cada una en su lista, con su estado; primero la más cercana | Aprobada |
| CP-35 | RF-19 | Web y Móvil | El cliente tiene una reserva | Abrirla por su código | Se ven sus datos | Responde la misma reserva que se creó | Aprobada |
| CP-36 | RF-25, RF-26 | Web y Móvil | El cliente creó o cambió una reserva | Abrir los avisos y marcar uno como leído | Un aviso por cambio; el marcado queda leído | Aparecen los avisos y el marcado guarda su fecha de lectura | Aprobada |
| CP-37 | RF-31, RF-40 | Web | Hay reservas hoy | Abrir el panel | Orden por hora y mesa, y un resumen que coincide | La lista sale ordenada y el resumen coincide | Aprobada |
| CP-38 | RF-33, RF-35 | Web | Reserva Pendiente de hoy, y otra de otro día | Confirmar y registrar la llegada | Confirmada y luego Completada; otro día se rechaza | Pasa por los dos estados; la llegada de otro día se rechaza con RN-18 | Aprobada |
| CP-39 | RF-34 | Web | Falta menos de 2 horas | El personal modifica, y cancela sin motivo y con motivo | Cambio aceptado; sin motivo se rechaza | Cambia las personas aunque falte poco; la hora nueva sí respeta las 2 horas de anticipación. Sin motivo responde 400 y con motivo queda Cancelada | Aprobada |
| CP-40 | RF-39 | Web | Reservas de varios estados, zonas y clientes | Filtrar por cada dato | Solo las que coinciden | Cada filtro devuelve las que corresponden | Aprobada |
| CP-41 | RF-42 | Web | Sesión de administrador | Crear, editar y eliminar una mesa sin reservas | La mesa cambia la disponibilidad | La mesa nueva se ofrece, se edita y se elimina | Aprobada |
| CP-42 | RF-09, RF-46, RNF-17 | Web y Móvil | Horario de 12:00 a 22:00 | Cambiar el horario de un día | Los horarios ofrecidos cambian | Las horas que terminarían tras el nuevo cierre dejan de ofrecerse | Aprobada |
| CP-43 | RF-09, RF-47, RF-48, RNF-17 | Web y Móvil | Intervalo de 30 minutos y 3 turnos | Cambiar un turno y un parámetro, también con un valor fuera de rango | Cambia la disponibilidad; el valor fuera de rango se rechaza | Con 60 minutos ya no se ofrece 12:30; un valor fuera de rango responde 400 y no se guarda ninguno | Aprobada |
| CP-44 | RF-57, RNF-28 | Compartido/Backend | Hay registros en la auditoría | Intentar modificarlos y borrarlos en la base | La base lo rechaza | `UPDATE` y `DELETE` fallan | Aprobada |
| CP-45 | RNF-41 | Web y Móvil | Una cuenta activa | Escribir 10 contraseñas incorrectas, repartidas entre la web y la app | El ingreso se pausa 15 minutos | 429 con los minutos que faltan, también con la correcta; los fallos de las dos se suman | Aprobada |
| CP-46 | RF-08, RNF-23, RNF-26, RNF-35 | Web y Móvil | Las dos API sobre la misma base | Hacer la misma consulta y la misma operación en las dos | El mismo resultado | La misma disponibilidad; una reserva creada en la app se modifica en la web y se cancela en la app | Aprobada |
| CP-47 | RNF-09, RNF-15 | Web y Móvil | PostgreSQL no responde | Usar la API | Un mensaje claro, sin detalles internos, y la API sigue en marcha | "El servicio no está disponible. Intenta en unos minutos"; al volver la base, todo sigue sin reiniciar | Aprobada |
| CP-48 | RF-61 | Web y Móvil | Sin iniciar sesión en la web | Abrir el menú, los eventos y las demás páginas | El contenido aparece completo | Cada plato muestra su precio y cada foto, su texto y su crédito. Las páginas se abrieron además en el navegador y en el emulador ([revision_web.md](revision_web.md), [revision_app.md](revision_app.md)) | Aprobada |

## Prueba automática de cada caso

Las pruebas se citan como `archivo › nombre`. El prefijo `mobile/` es de la app y `api-mobile/`, de la API móvil. Sin prefijo, `api.test.js`, `contrasenas.test.js`, `errores.test.js` e `ingreso.test.js` son de `api-web`; las tres últimas existen también en `api-mobile`.

| ID prueba | Prueba automática |
|---|---|
| CP-01 | `crear_reserva.test.js › CP-01: confirmada, con la menor mesa suficiente y código único` |
| CP-02 | `disponibilidad.test.js › CP-02: con la zona ocupada no hay ese horario en ella y se indica la otra` |
| CP-03 | `crear_reserva.test.js › CP-03` |
| CP-04 | `crear_reserva.test.js › CP-04`; `personal.test.js › Al registrar: datos incompletos, 11 personas (CP-04) y menos de 2 horas` |
| CP-05 | `disponibilidad.test.js › CP-05: el lunes no se atiende` |
| CP-06 | `disponibilidad.test.js › CP-06: 4 personas a las 20:30 sí, a las 21:00 no` |
| CP-07 | `disponibilidad.test.js › CP-07: 8 personas a las 20:30 no se ofrece; el último ingreso es 20:00` |
| CP-08 | `disponibilidad.test.js › CP-08: a las 16:00 está fuera de turno` |
| CP-09 | `disponibilidad.test.js › CP-09` |
| CP-10 | `crear_reserva.test.js › CP-10` |
| CP-11 | `modificar_cancelar.test.js › CP-11` |
| CP-12 | `modificar_cancelar.test.js › CP-12: modifica si hay disponibilidad; si no, la original queda intacta` |
| CP-13 | `coexistencia.test.js › CP-13 y CA-02: dos clientes piden la última mesa a la vez, uno por cada API`; `concurrencia.test.js › CP-13: con 10 solicitudes a la vez también queda una sola` |
| CP-14 | `crear_reserva.test.js › CP-14`; `coexistencia.test.js › CA-12 y RNF-23: las reglas rechazadas dan el mismo mensaje y el mismo código` |
| CP-15 | `api.test.js › CP-15: un cliente no ve, modifica ni cancela la reserva de otro`; `api.test.js › CP-15: rutas de otro rol y peticiones sin sesión válida`; `api-mobile/api.test.js › CP-15` |
| CP-16 | `admin.test.js › CP-16: solo entra el administrador`; `reportes.test.js › CP-16: reportes y auditoría son solo del administrador` |
| CP-17 | `api-mobile/api.test.js › CP-17: una cuenta de personal o de administrador no ingresa en la app (RF-04)` |
| CP-18 | `personal.test.js › CP-18: reserva telefónica sin cuenta, pendiente y sin notificaciones` |
| CP-19 | `personal.test.js › CP-19: "No asistió" a los 10 min se rechaza y a los 16 se acepta`; `estados.test.js › CP-19` |
| CP-20 | `personal.test.js › CP-20: 3 inasistencias generan una alerta y el cliente sigue activo` |
| CP-21 | `admin.test.js › CP-21: desactivar una mesa con reservas advierte, y no se puede eliminar` |
| CP-22 | `admin.test.js › CP-22: bloquear una fecha completa, unas horas o una mesa` |
| CP-23 | `correos.test.js › CP-23: si no se puede escribir, la reserva se crea y el correo se reintenta`; `correos.test.js › CA-09: crear, modificar y cancelar generan su correo; sin cuenta, ninguno` |
| CP-24 | `correos.test.js › CP-24: una reserva pendiente se confirma desde el enlace y queda auditada` |
| CP-25 | `reportes.test.js › RF-57, RF-58 y CP-25: auditoría con el valor anterior y el nuevo` |
| CP-26 | `api.test.js › CP-26: correo repetido con otras mayúsculas, y datos con mal formato`; `api-mobile/api.test.js › RNF-03: datos con mal formato y contraseñas débiles responden 400` |
| CP-27 | `api-web/rendimiento.test.js › CP-27: disponibilidad con 10 usuarios a la vez`; `api-mobile/rendimiento.test.js › CP-27: disponibilidad con 10 usuarios a la vez en la API móvil` |
| CP-28 | `admin.test.js › CP-28: la reserva de una mesa desactivada se avisa hasta cambiarla de mesa (RF-60)` |
| CP-29 | `api.test.js › Registro, ingreso y sesión (RF-01, RF-03, CA-11)`; `api-mobile/api.test.js › Ciclo completo del cliente: cuenta, reserva, notificaciones y perfil (CA-01)` |
| CP-30 | `contrasenas.test.js › Mínimo: 11 caracteres se rechazan y 12 se aceptan; un emoji cuenta como uno`; `api.test.js › RNF-01: el registro y el cambio rechazan contraseñas predecibles o de más de 72 bytes, y el ingreso no trunca` |
| CP-31 | `api.test.js › RNF-05: un token de sesión vencido responde 401`; `api-mobile/api.test.js › RNF-05: el token dura 7 días y uno vencido responde 401`; `auth.service.spec.ts` |
| CP-32 | `disponibilidad.test.js › RF-10: ofrece horarios cada 30 minutos dentro de los turnos` |
| CP-33 | `reservation-page.spec.ts › creates the reservation and shows what the API saved`; `mobile/reservation-page.spec.ts › creates the reservation in 3 steps and shows what the API saved (RNF-11)` |
| CP-34 | `my-reservations-page.spec.ts › shows the closest upcoming reservation first`; `mobile/my-reservations-page.spec.ts › separates upcoming reservations from the history (RF-18)` |
| CP-35 | `api.test.js › Ciclo de la reserva: crear, ver, modificar y cancelar (CA-01)`; `mobile/reservations.service.spec.ts › creates, reads, modifies and cancels a reservation by its code` |
| CP-36 | `api.test.js › Notificaciones (RF-25, RF-26)`; `mobile/notifications-page.spec.ts › marks a notification as read and reads the list again (RF-26)` |
| CP-37 | `personal.test.js › CA-07: ver el día, confirmar, registrar la llegada y corregir` |
| CP-38 | `personal.test.js › CA-07: ver el día, confirmar, registrar la llegada y corregir`; `estados.test.js › RN-18` |
| CP-39 | `personal.test.js › RF-34: modifica y cancela sin límite de tiempo; cancelar exige motivo`; `modificar_cancelar.test.js › RN-09` |
| CP-40 | `personal.test.js › RF-39: filtros por estado, zona y cliente` |
| CP-41 | `admin.test.js › RF-42 y CA-08: crear, editar y eliminar mesas` |
| CP-42 | `admin.test.js › RF-46 y CA-08: el horario de atención cambia la disponibilidad` |
| CP-43 | `admin.test.js › RF-47 y CA-08: los turnos cambian la disponibilidad`; `admin.test.js › RF-48 y CA-08: los parámetros cambian la disponibilidad y respetan su rango` |
| CP-44 | `triggers.test.js › RN-21: la auditoría no se modifica ni se elimina` |
| CP-45 | `ingreso.test.js › Diez incorrectas seguidas pausan el ingreso 15 minutos, también con la correcta`; `coexistencia.test.js › RNF-41: las contraseñas incorrectas en la web y en la app se suman` |
| CP-46 | `coexistencia.test.js › CA-12 y RNF-23: la misma consulta de disponibilidad da el mismo resultado`; `coexistencia.test.js › CA-12 y RNF-35: una reserva creada en la app se gestiona desde la web` |
| CP-47 | `api.test.js › RNF-09: sin base de datos, el mensaje dice que el servicio no está disponible`; `errores.test.js › RNF-09: con la base detenida responde 500 con un mensaje claro` |
| CP-48 | `menu-page.spec.ts › lists every section of the menu, with a price for each dish`; `mobile/menu-page.spec.ts › shows a photo for each section and its dishes in photos, with price and credit`; `place-photos.spec.ts` |

## Requisitos sin caso CP propio

RF-05, RF-06, RF-07, RF-22, RF-41, RF-49, RF-51, RF-52, RF-59, RF-53, RF-54, RF-55, RF-56 no son de prioridad M. Se comprueban con una prueba automática que los nombra, citada en la [matriz RF → prueba](trazabilidad_iso9126.md#matriz-rf--prueba-rnf-25).

## Criterios de aceptación

Cada criterio general del alcance (sección 14.1), con los casos que lo comprueban y el lugar donde se muestra en la demo ([guion_demo.md](guion_demo.md)).

| Criterio | Qué exige | Casos de prueba | En la demo |
|---|---|---|---|
| CA-01 | El cliente reserva, modifica y cancela en la web y en la app | CP-01, CP-11, CP-12, CP-29, CP-31, CP-33, CP-34, CP-35 | CA-01: web, pasos 1 a 4; app, pasos 1 a 4 |
| CA-02 | Nunca dos reservas solapadas en la misma mesa | CP-03, CP-13 | CA-02, pasos 1 a 3 |
| CA-03 | Nunca una mesa más chica que el grupo | CP-01, CP-10 | CA-03, pasos 1 y 2 |
| CA-04 | Se rechaza lo que está fuera de horario, turno o fecha | CP-04 a CP-09, CP-22, CP-32 | CA-04, pasos 1 a 6 |
| CA-05 | El cliente respeta el plazo de 2 horas | CP-11 | CA-05, pasos 1 a 4 |
| CA-06 | Nadie ve reservas ajenas; la app rechaza otros roles | CP-15, CP-16, CP-17 | CA-06, pasos 1 a 4 |
| CA-07 | El personal atiende el día | CP-18, CP-19, CP-20, CP-28, CP-37 a CP-40 | CA-07, pasos 1 a 7 |
| CA-08 | Los cambios del administrador cambian la disponibilidad | CP-21, CP-22, CP-28, CP-41, CP-42, CP-43 | CA-08, pasos 1 a 4 |
| CA-09 | Avisos en la aplicación y correos simulados | CP-23, CP-24, CP-36 | CA-09, pasos 1 a 5 |
| CA-10 | Toda acción queda en la auditoría | CP-25, CP-44 | CA-10 |
| CA-11 | Contraseñas con hash | CP-29, CP-30 | CA-11: consulta en pgAdmin y pasos 1 a 4 |
| CA-12 | El mismo resultado en la web y en la app | CP-13, CP-14, CP-46 | CA-12, pasos 1 a 5 |
| CA-13 | La demo completa, sin errores | Las cinco suites | CA-13 y el ensayo del guion |
