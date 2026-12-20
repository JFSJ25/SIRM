# Gestión de cambios (E-03)

Qué cambió en el proyecto desde el primer parcial, por qué y a qué afectó. También contiene las decisiones técnicas y el texto para actualizar el Plan.

**Cómo se registra un cambio**
1. Se describe el cambio y su motivo.
2. Se revisa a qué afecta: requisitos, modelos, código y pruebas.
3. El equipo lo aprueba. Si es grande, también el docente.
4. Se aplica, se actualiza la trazabilidad y sube la versión del alcance.

**Cómo leer las tablas**
- **Versión:** la del alcance que lo incluyó. C-xx es la fila de su sección 1.4.
- **Aprobado por:** la aprobación de CAM-01 está en el Plan. Las de CAM-02 a CAM-26 y las de las decisiones se registraron el 20 de diciembre de 2026.
- CAM-02, CAM-03 y CAM-04 son anteriores a la entrega del Plan (27-oct-2026), que ya los incluye.
- **Motivo:** sale del alcance, del Plan o de los commits. Los de CAM-07, CAM-11, CAM-15, CAM-19 y CAM-26 no estaban escritos; el equipo los fijó el 20 de diciembre de 2026.

## Registro de cambios

| ID | Fecha | Versión | Cambio | Motivo | Impacto en requisitos | Impacto en modelos/diseño | Impacto en implementación | Impacto en pruebas | Trazabilidad actualizada | Aprobado por |
|---|---|---|---|---|---|---|---|---|---|---|
| CAM-01 | 15-oct-2026 | Plan; C-06 | Se elimina la recuperación de contraseña por correo | Complejidad técnica alta para el tiempo disponible | NA-03. Después se agregó RF-59: la restablece el administrador (CAM-20) | CU-23 | No existe la ruta de recuperación | Ninguna en ese momento; CAM-20 agregó las suyas | Sí: RF-59 en la matriz | André Granda |
| CAM-02 | 25-oct-2026 | 3.0; C-03 y C-04 | Máximo 10 personas en cualquier canal, sin unir mesas. Cada reserva guarda su mesa | La mesa más grande es de 10. Unir mesas complica la asignación | RF-13, RF-32; RN-10; NA-07 | DC-01: una reserva, una mesa. Desaparece la tabla `ReservaMesa` | Columna `mesa_id` en `reservas` | CP-04, CP-07 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-03 | 25-oct-2026 | 3.0; C-05 | Sin notificaciones push. Quedan el correo y los avisos en la aplicación | Las push piden cuentas de desarrollador y configuración de producción | RF-25, RF-26; NA-02 | CU-08 | Tabla `notificaciones` con dos canales | CP-36 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-04 | 25-oct-2026 | 3.0; C-09 | El volumen de prueba baja a unas 100 reservas y 10 usuarios a la vez | Es un prototipo académico con servicios gratuitos | RNF-16, RNF-31; NA-31 | Ninguno | `datos_prueba.sql` | CP-27 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-05 | 11-dic-2026 | 4.0; C-01 | Dos API independientes, `api-web` y `api-mobile`, en lugar de una compartida | La app debe exponer solo lo del cliente, con su propio token y sus propios cambios | RF-04, RNF-23, RNF-35; NA-25 | Arquitectura; DC-02d, DS-03, DS-06 | Carpeta `backend/api-mobile` | CP-13, CP-17, CP-46 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-06 | 11-dic-2026 | 4.0; C-02 | Las reglas de negocio pasan a funciones de PostgreSQL | Con dos API, es la forma de que las dos apliquen lo mismo | RNF-08, RNF-18, RNF-28 | DS-01, DS-03, DS-04 | Migraciones 001 a 017 | CP-01 a CP-14 y CP-19, contra la base | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-07 | 11-dic-2026 | 4.0; C-07 | "No asistió" lo marca el personal. Ya no es automático | La persona que atiende sabe si el cliente avisó o está por llegar | RF-36; RN-13; NA-08 | CU-14, DS-05 | `sp_actualizar_estado_reserva`; no hay tarea automática | CP-19 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-08 | 11-dic-2026 | 4.0; C-08 | Se elimina marcar una mesa como libre u ocupada | La ocupación se deduce de las reservas, sin un dato que pueda quedar viejo | RF-41; RN-12; NA-09 | CU-18 | `fn_cuadricula_mesas` | `reportes.test.js › RF-41` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-09 | 11-dic-2026 | 4.0; C-10 a C-12 | Tecnología definida: Ionic, Angular y Capacitor; estilo del backend de referencia; rutas en español | El Plan dejaba la tecnología para el segundo hemisemestre | RNF-26, RNF-34, RNF-36 | Arquitectura; DC-02, DC-04 | Convenciones de las dos API y de la app | Todas las suites | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-10 | 11-dic-2026. Registrado el 19-dic-2026 | 4.0 | Se elimina HTTPS y el entorno de demostración en línea. Todo se ejecuta en local | El proyecto no se despliega. En local no hay un servicio que entregue el certificado | Ningún requisito lo pedía: era un compromiso del Plan (M8). Relacionado con RNF-01 y RNF-05 | Arquitectura: todo en un PC | HTTP en el PC; `cleartext` en la app para Android | El requisito de NIST sobre el canal queda como "No aplica a la demo" | Sí: matriz ISO 9126 y SRS 1.2 | Alex André Granda Rodríguez (Project Manager) |
| CAM-11 | 11-dic-2026. Registrado el 19-dic-2026 | 4.0 | Reducción de alcance: no se sugieren horarios cercanos. En su lugar se indica si la otra zona tiene horarios | La consulta ya muestra todas las horas libres del día, así que la persona ve las cercanas. Lo que no podía ver era la otra zona | RF-11 reemplaza la sugerencia del módulo M2 | CU-03 | `consultarDisponibilidadService` (campo `otra_zona`); `availability-form.ts` en la web y en la app | CP-02 | Sí: RF-11 y NEC-02 | Alex André Granda Rodríguez (Project Manager) |
| CAM-12 | 11-dic-2026 | 4.1 | Reglas precisadas: anticipación para todos los roles, qué cuenta para el límite de 3, mesa ocupada por una Completada y correcciones de estado | Al escribir las rutinas aparecieron casos que el texto no resolvía | RF-32; RN-05, RN-11, RN-12; sección 7.1 | Estados de una reserva | Migraciones 005 a 010 | CP-09, CP-14, CP-19; `estados.test.js` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-13 | 12-dic-2026 | 4.3 y 4.4 | Advertencia con cantidad de reservas antes de cerrar o desactivar; rango de cada parámetro; cuadrícula de mesas; búsqueda de clientes y de mesas libres. Reportes y auditoría pasan de F8 a F4 | Sin esas consultas el personal no podía completar RF-32 ni RF-37. Los rangos evitan valores imposibles | RF-32, RF-37, RF-41, RF-45, RF-48, RF-51 | CU-18 a CU-21; DC-02b, DC-02c | Migraciones 016 y 017; rutas de `/api/personal` y `/api/admin` | CP-21, CP-43 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-14 | 12-dic-2026 | 4.5 | Los correos se simulan en archivos `.html`. Sin SMTP ni cuentas externas | No depender de un servicio externo en la demo | RF-27 a RF-30, RNF-09; NA-02 | DS-02 | `correos.service.js`, `correos.tarea.js` | CP-23; `correos.test.js › CA-09` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-15 | 12-dic-2026 | 4.6 | Reintentos configurables y recordatorio nuevo si la reserva cambia de hora | Un recordatorio con la hora anterior confundiría al cliente | RF-29, RF-30 | DS-02, CU-09 | Migración 018; página `/recordatorio` | CP-23, CP-24; `esquema.test.js › RF-29` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-16 | 13-dic-2026 | 4.7 | Calidad completa según ISO/IEC 9126: las 27 subcaracterísticas y la calidad en uso | La materia pide el modelo completo | RNF-25 a RNF-40, nuevos | Ninguno | Pool de 10 conexiones escrito a la vista | Pruebas de token vencido y de error 500 | Sí: se creó `trazabilidad_iso9126.md` | Alex André Granda Rodríguez (Project Manager) |
| CAM-17 | 13-dic-2026 | 4.8 | Contraseña fuerte: de 8 a 72 caracteres con mezcla de tipos. Reemplazado por CAM-21 | Proteger las cuentas | RF-01, RF-06, RF-51, RNF-01 | Ninguno | `contrasenas.js`; botón para ver la contraseña | `api.test.js › RNF-03` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-18 | 13-dic-2026 | 4.9 | Todas las rutas con sesión de `api-mobile` exigen el rol cliente. El token de la app dura 7 días | Un token del personal no debe servir en la app. Escribir la contraseña en el teléfono es incómodo | RF-04, RNF-05 | DS-06, DC-02d | `autorizar('cliente')` en cada ruta; `cors` | CP-17, CP-31 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-19 | 14-dic-2026. Requisito agregado el 19-dic-2026 | 4.12 y 4.21 | Páginas informativas: menú con precios de referencia, eventos, el restaurante, contacto, políticas y preguntas frecuentes | Dar contexto a quien todavía no conoce el local. Se agregaron sin requisito, y NA-10 las contradecía | RF-61, nuevo; NA-10, precisado | CU-26. Sin diagrama: es contenido fijo | Páginas de la web y de la app, sin API ni tablas | CP-48 | Sí: RF-61 en todas las matrices | Alex André Granda Rodríguez (Project Manager) |
| CAM-20 | 17 al 19-dic-2026 | 4.13, 4.14 y 4.19 | El administrador restablece la contraseña de un cliente o del personal a una temporal al azar, que llega por correo simulado | Sin recuperación (CAM-01), quien olvidaba su contraseña perdía la cuenta. Primero fue una contraseña fija; se cambió porque cualquiera podía conocerla | RF-59, nuevo; NA-03 | CU-23; DC-02c, DC-03c | Migraciones 019 y 020; `generarContrasenaTemporal` | `admin.test.js › RF-59`; `password-notice.spec.ts` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-21 | 18 y 19-dic-2026 | 4.15 y 4.16 | Contraseñas según NIST SP 800-63B-4: largas, sin mezcla obligatoria y no predecibles. El mínimo quedó en 12, no en los 15 de la guía | NIST desaconseja la mezcla obligatoria. Con 15 caracteres, escribirla en el teléfono era incómodo | RF-01, RF-06, RF-51, RNF-01 | CU-01 | `contrasenas-bloqueadas.js` en las dos API; `password-rules.ts` en la web y en la app | CP-30; `contrasenas.test.js` | Sí, con la desviación justificada | Alex André Granda Rodríguez (Project Manager) |
| CAM-22 | 18-dic-2026 | 4.15 | El ingreso se pausa 15 minutos tras 10 contraseñas incorrectas seguidas | Frenar los intentos de adivinar una contraseña | RNF-41, nuevo | CU-02, DS-06 | Migración 021; `fn_registrar_ingreso` | CP-45 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-23 | 19-dic-2026 | 4.17 | Dos rutinas pasan a procedimientos y hay tres triggers nuevos: capacidad, auditoría solo de inserción y fecha de configuración | Proteger los datos también de cambios hechos a mano en la base | RN-02, RN-21; RNF-28 | DC-01; `modelo_datos.md` | Migración 022 | CP-44; `triggers.test.js` | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-24 | 19-dic-2026 | 4.18 | Aviso fijo de las reservas cuya mesa quedó fuera de servicio | Antes se advertía una sola vez, al hacer el cambio, y la reserva podía olvidarse | RF-60 y RN-26, nuevos; RF-45 | CU-17; DC-02b | Migración 023; `fn_reservas_por_reubicar` | CP-28 | Sí | Alex André Granda Rodríguez (Project Manager) |
| CAM-25 | 19-dic-2026 | SRS 1.0 | Se agrega NEC-12: el administrador necesita saber quién creó, modificó o canceló cada reserva y cuándo | El Plan describía el problema (1.1, cuarto punto) y lo incluía en M8, pero no como necesidad | RF-57, RF-58 y RNF-28 apuntan a NEC-12 | Ninguno: CU-25 ya existía | Ninguno | Ninguno: CP-25 y CP-44 ya lo comprobaban | Sí: fuentes, SRS y matriz integral | Alex André Granda Rodríguez (Project Manager) |
| CAM-26 | 11 al 14-dic-2026. Registrado el 19-dic-2026 | Proceso | Desviación del cronograma: las fases F0 a F8 se hicieron en cuatro días seguidos y no en sprints de dos semanas | Durante el primer hemisemestre el equipo priorizó cerrar la especificación y el diseño antes de programar, para reducir el retrabajo. Con el alcance consolidado en la versión 4.0 (11-dic-2026), las reglas de negocio definidas y un plan aprobado por bloques (alcance, sección 15), se optó por ejecutar las fases F0 a F8 en iteraciones cortas y continuas, del 11 al 14 de diciembre, con asistencia de Claude Code bajo la dirección del equipo. Así se tuvo el producto completo con antelación y quedó el tiempo restante para la verificación, la documentación y la preparación de la sustentación. | Ninguno | Ninguno | Los incrementos existen, pero en días: una fase tras otra, con commits por tarea | Las suites se corrieron al cerrar cada bloque (RNF-33) | Sí: cada historia lleva el sprint planificado y la fecha real | Alex André Granda Rodríguez (Project Manager) |

**Versiones sin cambio de requisitos.** Las versiones 4.2, 4.10, 4.11 y 4.20 documentaron el avance (rutas, app, cierre y diagramas), sin cambiar requisitos, reglas ni exclusiones. La 4.22 solo dio prioridad a RNF-37 a RNF-40 y completó fechas. Su detalle está en la sección 18 del alcance.

## Bitácora de decisiones

El Plan anunciaba una bitácora en su sección 11.2, que no llegó a incluirse. Esta se reconstruyó el 19 de diciembre de 2026 a partir del historial de Git. Las fechas son las de los commits. DEC-18 se agregó el 20 de diciembre.

| ID | Fecha | Decisión | Alternativa | Por qué | Commits | Aprobado por |
|---|---|---|---|---|---|---|
| DEC-01 | 11-dic-2026 | Dos API separadas, una para la web y otra para la app | Una sola API con rutas por rol | La app expone solo lo del cliente. Las reglas comunes están en la base | `f517f5c`, `7a42d25` | Alex André Granda Rodríguez (Project Manager) |
| DEC-02 | 11-dic-2026 | Las reglas de negocio viven en PostgreSQL | Reglas en JavaScript, repetidas en cada API | Una regla se escribe y se prueba una vez, y vale para las dos API | `63f7b24`, `e90aa9a` | Alex André Granda Rodríguez (Project Manager) |
| DEC-03 | 11-dic-2026 | Guardar el esquema real como `schema.sql` y cambiarlo solo con migraciones numeradas | Cambiar la base a mano | Cualquiera puede crear la base desde cero | `4725cd7`, `9952703` | Alex André Granda Rodríguez (Project Manager) |
| DEC-04 | 11-dic-2026 | Reloj del restaurante en una función, con la zona horaria en `configuracion` | Usar la hora del servidor | El resultado no depende de dónde corra la base | `3a980c6` | Alex André Granda Rodríguez (Project Manager) |
| DEC-05 | 11-dic-2026 | Evitar la doble reserva con `LOCK TABLE` y la restricción de exclusión | Solo validar en la aplicación | La primera ordena las solicitudes; la segunda protege aunque falle la primera | `4725cd7`, `9a3597e` | Alex André Granda Rodríguez (Project Manager) |
| DEC-06 | 11-dic-2026 | Sin ORM: SQL con parámetros en los repositorios | Un ORM como Prisma o Sequelize | Cada consulta se puede leer y explicar | `d85c5ea` | Alex André Granda Rodríguez (Project Manager) |
| DEC-07 | 11-dic-2026 | Simplificar la base, las pruebas y las herramientas | Mantener mecanismos de producción | El equipo debe poder explicar cada parte | `9a3597e` | Alex André Granda Rodríguez (Project Manager) |
| DEC-08 | 12-dic-2026 | Correos simulados en archivos | Mailtrap, Ethereal u otro servicio | La demo no depende de internet ni de cuentas | `7049d20`, `926c9f4` | Alex André Granda Rodríguez (Project Manager) |
| DEC-09 | 13-dic-2026 | Ionic con Angular y Capacitor para la app | Nativa o Flutter | El equipo ya usaba Angular en la web | `dbecba6` | Alex André Granda Rodríguez (Project Manager) |
| DEC-10 | 13-dic-2026 | Token de 7 días en la app y de 8 horas en la web; CORS solo en `api-mobile` | La misma duración en las dos | Escribir la contraseña en un teléfono es incómodo. La web usa un proxy y no necesita CORS | `59edcbd`, `7a42d25`, `48a91e0` | Alex André Granda Rodríguez (Project Manager) |
| DEC-11 | 14-dic-2026 | Integración continua con un PostgreSQL temporal | Correr las pruebas solo a mano | Cada push comprueba que la base se crea desde cero y que nada se rompió | `5695b2e` | Alex André Granda Rodríguez (Project Manager) |
| DEC-12 | 14-dic-2026 | Páginas de contenido estáticas, sin API ni tablas | Gestionar la carta desde el sistema | Gestionar la carta es otro sistema (NA-10) | `0e1310f`, `c2f2699` | Alex André Granda Rodríguez (Project Manager) |
| DEC-13 | 18 y 19-dic-2026 | Contraseñas según NIST SP 800-63B-4, con un mínimo de 12 caracteres | Mínimo de 15, como dice la guía, o mezcla obligatoria | Equilibrio entre seguridad y comodidad en el teléfono. Se compensa con el rechazo de las predecibles y la pausa | `7ac4ac2`, `a12cf67` | Alex André Granda Rodríguez (Project Manager) |
| DEC-14 | 18-dic-2026 | La cuenta de intentos fallidos vive en la base | Contar en la memoria de cada API | Los fallos en la web y en la app se suman | `d395122` | Alex André Granda Rodríguez (Project Manager) |
| DEC-15 | 18 y 19-dic-2026 | Contraseña temporal al azar, enviada por correo simulado sin pasar por `notificaciones` | Una contraseña fija para todos | No queda legible en la base y es distinta para cada persona | `832bc08`, `0beaaac` | Alex André Granda Rodríguez (Project Manager) |
| DEC-16 | 19-dic-2026 | Triggers para la capacidad y para la auditoría | Confiar solo en las rutinas | Protegen también de los cambios hechos a mano en pgAdmin | `9f45114` | Alex André Granda Rodríguez (Project Manager) |
| DEC-17 | 19-dic-2026 | Calcular las reservas por reubicar al consultarlas | Guardar una marca en cada reserva | No hay un dato que pueda quedar viejo | `90f1745` | Alex André Granda Rodríguez (Project Manager) |
| DEC-18 | 11-dic-2026 | Iteraciones cortas continuas con asistencia de Claude Code | Sprints de dos semanas, según el Plan; reducir el alcance a lo de prioridad M | Durante el primer hemisemestre el equipo priorizó cerrar la especificación y el diseño antes de programar, para reducir el retrabajo. Con el alcance consolidado en la versión 4.0 (11-dic-2026), las reglas de negocio definidas y un plan aprobado por bloques (alcance, sección 15), se optó por ejecutar las fases F0 a F8 en iteraciones cortas y continuas, del 11 al 14 de diciembre, con asistencia de Claude Code bajo la dirección del equipo. Así se tuvo el producto completo con antelación y quedó el tiempo restante para la verificación, la documentación y la preparación de la sustentación. **Consecuencias:** incrementos diarios en lugar de quincenales; cada integrante revisa y defiende la parte de su rol (alcance, sección 15.4) | `f517f5c` a `ce35cc3` (F0 a F8); CAM-26 | Alex André Granda Rodríguez (Project Manager) |

## Correspondencia de las reglas de negocio

El Plan numeró 10 reglas y el alcance tiene 26. Los documentos del segundo parcial usan siempre la numeración del alcance.

| Plan | Regla | Alcance | Diferencia |
|---|---|---|---|
| RN-01 | Sin reservas superpuestas en una mesa | RN-01 | Ninguna |
| RN-02 | Duración y fin antes del cierre | RN-04 y RN-07 | Se separó en dos |
| RN-03 | Anticipación de 2 horas a 30 días | RN-05 | Vale también para el personal (CAM-12) |
| RN-04 | Máximo 10 personas, sin unir mesas | RN-10 | Ninguna |
| RN-05 | Máximo 3 reservas activas | RN-11 | Solo cuentan las que no terminaron (CAM-12) |
| RN-06 | Modificar o cancelar hasta 2 horas antes | RN-08 | El personal sigue sin plazo, en RN-09 |
| RN-07 | Inasistencia tras 15 minutos | RN-13 | La marca el personal; ya no es automática (C-07, CAM-07) |
| RN-08 | Alerta con 3 inasistencias en 90 días | RN-14 | Ninguna |
| RN-09 | Estados de una reserva | RN-15 | Se agregaron las correcciones (CAM-12) |
| RN-10 | Sin reservas en días cerrados ni mesas bloqueadas | RN-17 | Ninguna |

Las demás reglas del alcance precisan temas que el Plan trataba en el texto: capacidad (RN-02), turnos (RN-03), intervalo (RN-06), liberación de la mesa (RN-12), acceso (RN-16), auditoría (RN-21) y otras.

## Hallazgos del proceso

| ID | Hallazgo | Qué se hizo |
|---|---|---|
| HP-01 | **No se llevaron actas formales.** El Plan anunciaba un registro de actas (11.3) que no existe. La coordinación quedó en Git y en el grupo de mensajería | No se reconstruyen. El Anexo A del Plan conserva capturas de las reuniones del primer parcial. Desde ahora, la validación del SRS tiene su acta ([srs_29148.md](srs_29148.md), sección 5.3) |
| HP-02 | La bitácora de decisiones tampoco existía | Reconstruida en este documento |
| HP-03 | Varios cambios se aplicaron sin registrar su impacto | Registrados aquí, de CAM-02 a CAM-26 |
| HP-04 | El cronograma real no siguió los sprints del Plan | Registrado como CAM-26. Primero se cerraron la especificación y el diseño, y luego las fases F0 a F8 se hicieron en iteraciones cortas y continuas (DEC-18). El tiempo restante quedó para verificar, documentar y preparar la sustentación |

## Texto para pegar en el Plan

El Plan es un archivo de Word que el equipo actualiza a mano. Esto es lo que hay que cambiar.

### Sección 2: agregar una fila

| ID | Interesado | Necesidad preliminar |
|---|---|---|
| NEC-12 | Administrador | Saber quién creó, modificó o canceló cada reserva y cuándo. |

### Sección 9.1: reemplazar la tabla
Borrar el ejemplo de los eventos privados con depósito y poner:

> Durante el primer parcial el docente no introdujo cambios; los cambios gestionados fueron internos (ver 9.3).

### Sección 9.2: reemplazar la tabla

> No aplica, porque no hubo un cambio introducido por el docente. El impacto de los cambios internos está en la sección 9.3 y, con más detalle, en el documento de gestión de cambios (E-03).

### Sección 9.3: agregar estas filas

| ID | Fecha | Elemento Afectado | Cambio | Motivo | ¿Interfiere? | Aprobado por |
|---|---|---|---|---|---|---|
| CAM-02 | 25-oct-2026 | 1.5.1, RN-04 | Máximo 10 personas en cualquier canal, sin unir mesas. Cada reserva guarda su mesa. | La mesa más grande es de 10. Unir mesas complica la asignación. | No. Ya está en el Plan entregado. | Alex André Granda Rodríguez (Project Manager) |
| CAM-03 | 25-oct-2026 | 1.4 (Operativas), M4 | Sin notificaciones push. Quedan el correo y los avisos en la aplicación. | Las push piden cuentas de desarrollador y configuración de producción. | No. Ya está en el Plan entregado. | Alex André Granda Rodríguez (Project Manager) |
| CAM-04 | 25-oct-2026 | 1.5.1 | El volumen de prueba baja a unas 100 reservas y 10 usuarios a la vez. | Es un prototipo académico con servicios gratuitos. | No. Ya está en el Plan entregado. | Alex André Granda Rodríguez (Project Manager) |
| CAM-05 | 11-dic-2026 | Sección 10 (capa común) | Dos API independientes, api-web y api-mobile, en lugar de una compartida. | La app debe exponer solo lo del cliente, con su propio token y sus propios cambios. | Aumenta el trabajo. Las reglas comunes están en la base. | Alex André Granda Rodríguez (Project Manager) |
| CAM-06 | 11-dic-2026 | Sección 10 (validar en el servidor) | Las reglas de negocio pasan a funciones de PostgreSQL. | Con dos API, es la forma de que las dos apliquen lo mismo. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-07 | 11-dic-2026 | RN-07 | "No asistió" lo marca el personal. Ya no es automático. | La persona que atiende sabe si el cliente avisó o está por llegar. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-08 | 11-dic-2026 | M5 | Se elimina marcar una mesa como libre u ocupada. | La ocupación se deduce de las reservas, sin un dato que pueda quedar viejo. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-09 | 11-dic-2026 | 1.4 (Técnicas), 1.5.6 | Tecnología definida: Ionic, Angular y Capacitor; estilo del backend de referencia; rutas en español. | El Plan dejaba la tecnología para el segundo hemisemestre. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-10 | 11-dic-2026 | 1.4 (Técnicas), 1.5.1, 1.5.6, M8 | Se elimina HTTPS y el entorno de demostración en línea. Todo se ejecuta en local. | El proyecto no se despliega. En local no hay un servicio que entregue el certificado. | No. Riesgo aceptado: los datos son ficticios y no salen de la red local. | Alex André Granda Rodríguez (Project Manager) |
| CAM-11 | 11-dic-2026 | M2 | Reducción de alcance: no se sugieren horarios cercanos. En su lugar se indica si la otra zona tiene horarios. | La consulta ya muestra todas las horas libres del día, así que la persona ve las cercanas. Lo que no podía ver era la otra zona. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-12 | 11-dic-2026 | RN-03, RN-05 | Reglas precisadas: anticipación para todos los roles, qué cuenta para el límite de 3, mesa ocupada por una Completada y correcciones de estado. | Al escribir las rutinas aparecieron casos que el texto no resolvía. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-13 | 12-dic-2026 | M5, M6 | Advertencia con cantidad de reservas antes de cerrar o desactivar; rango de cada parámetro; cuadrícula de mesas; búsqueda de clientes y de mesas libres. Reportes y auditoría pasan de F8 a F4. | Sin esas consultas el personal no podía completar RF-32 ni RF-37. Los rangos evitan valores imposibles. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-14 | 12-dic-2026 | 1.4 (Operativas), M4 | Los correos se simulan en archivos .html. Sin SMTP ni cuentas externas. | No depender de un servicio externo en la demo. | No. Reduce un riesgo (R-07). | Alex André Granda Rodríguez (Project Manager) |
| CAM-15 | 12-dic-2026 | M4 | Reintentos configurables y recordatorio nuevo si la reserva cambia de hora. | Un recordatorio con la hora anterior confundiría al cliente. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-16 | 13-dic-2026 | Sección 4 | Calidad completa según ISO/IEC 9126: las 27 subcaracterísticas y la calidad en uso. | La materia pide el modelo completo. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-17 | 13-dic-2026 | M8 | Contraseña fuerte: de 8 a 72 caracteres con mezcla de tipos. Reemplazado por CAM-21. | Proteger las cuentas. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-18 | 13-dic-2026 | M1, M8 | Todas las rutas con sesión de api-mobile exigen el rol cliente. El token de la app dura 7 días. | Un token del personal no debe servir en la app. Escribir la contraseña en el teléfono es incómodo. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-19 | 14-dic-2026 | 1.5.5 (excluía la consulta del menú) | Páginas informativas: menú con precios de referencia, eventos, el restaurante, contacto, políticas y preguntas frecuentes. | Dar contexto a quien todavía no conoce el local. Se agregaron sin requisito, y NA-10 las contradecía. | Amplía el alcance, con prioridad Podría. | Alex André Granda Rodríguez (Project Manager) |
| CAM-20 | 17 al 19-dic-2026 | CAM-01, M6 | El administrador restablece la contraseña de un cliente o del personal a una temporal al azar, que llega por correo simulado. | Sin recuperación (CAM-01), quien olvidaba su contraseña perdía la cuenta. Primero fue una contraseña fija; se cambió porque cualquiera podía conocerla. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-21 | 18 y 19-dic-2026 | M8 | Contraseñas según NIST SP 800-63B-4: largas, sin mezcla obligatoria y no predecibles. El mínimo quedó en 12, no en los 15 de la guía. | NIST desaconseja la mezcla obligatoria. Con 15 caracteres, escribirla en el teléfono era incómodo. | No. El límite de intentos y el hash compensan el mínimo menor. | Alex André Granda Rodríguez (Project Manager) |
| CAM-22 | 18-dic-2026 | NEC-11, M8 | El ingreso se pausa 15 minutos tras 10 contraseñas incorrectas seguidas. | Frenar los intentos de adivinar una contraseña. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-23 | 19-dic-2026 | RN-01, M8 | Dos rutinas pasan a procedimientos y hay tres triggers nuevos: capacidad, auditoría solo de inserción y fecha de configuración. | Proteger los datos también de cambios hechos a mano en la base. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-24 | 19-dic-2026 | M5, M6 | Aviso fijo de las reservas cuya mesa quedó fuera de servicio. | Antes se advertía una sola vez, al hacer el cambio, y la reserva podía olvidarse. | No. | Alex André Granda Rodríguez (Project Manager) |
| CAM-25 | 19-dic-2026 | Sección 2 | Se agrega NEC-12: el administrador necesita saber quién creó, modificó o canceló cada reserva y cuándo. | El Plan describía el problema (1.1, cuarto punto) y lo incluía en M8, pero no como necesidad. | No. Solo completa la trazabilidad. | Alex André Granda Rodríguez (Project Manager) |
| CAM-26 | 11 al 14-dic-2026 | Secciones 5, 6 y 7 | Desviación del cronograma: las fases F0 a F8 se hicieron en cuatro días seguidos y no en sprints de dos semanas. | Durante el primer hemisemestre el equipo priorizó cerrar la especificación y el diseño antes de programar, para reducir el retrabajo. Con el alcance consolidado en la versión 4.0 (11-dic-2026), las reglas de negocio definidas y un plan aprobado por bloques (alcance, sección 15), se optó por ejecutar las fases F0 a F8 en iteraciones cortas y continuas, del 11 al 14 de diciembre, con asistencia de Claude Code bajo la dirección del equipo. Así se tuvo el producto completo con antelación y quedó el tiempo restante para la verificación, la documentación y la preparación de la sustentación. | Sí: no hubo revisión ni retrospectiva cada dos semanas. Queda margen hasta el 12 de enero de 2027. | Alex André Granda Rodríguez (Project Manager) |

### Otras frases del Plan que ya no coinciden

| Sección | Qué dice | Qué debería decir | Cambio |
|---|---|---|---|
| 1.4 y 1.5.1 | Hay un entorno de demostración gratuito | El sistema se ejecuta y se muestra en local | CAM-10 |
| 1.5.2, M2 | Sugiere horarios cercanos | Indica si la otra zona tiene horarios | CAM-11 |
| 1.5.2, M4 | Correo por un servicio gratuito o bandeja de pruebas | Correo simulado en archivos | CAM-14 |
| 1.5.2, M5 | Marca la mesa libre u ocupada | Quitar la frase | CAM-08 |
| 1.5.2, M8 | Comunicación por HTTPS | Quitar la frase | CAM-10 |
| 1.5.3, RN-07 | La reserva pasa sola a "No asistió" | El personal la marca después de 15 minutos | CAM-07 |
| 1.5.5 | Excluye la consulta de menú | Excluye la gestión de la carta y los pedidos; el menú es una página informativa | CAM-19 |
| 1.5.6 | Se cumple en el entorno de demostración | Se cumple en la ejecución local | CAM-10 |
| 1.5.6, 8.3 | Citan las secciones 11.2 y 11.3 | Citar el documento de gestión de cambios (E-03). No hubo actas | HP-01, HP-02 |
