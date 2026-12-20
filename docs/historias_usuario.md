# Historias de usuario (E-04)

Historias del sistema con sus criterios de aceptación. Salen de los requisitos de [alcance_v4.md](../alcance_v4.md) y de las necesidades del Plan. Los casos de uso están en [casos_uso.md](casos_uso.md), y las pruebas, en [pruebas.md](pruebas.md).

**Cómo leerlas**
- **Prioridad:** la más alta de los requisitos que cubre (M, S o C).
- **Puntos: Estimado.** El equipo no estimó en su momento. Se calcularon el 19 de diciembre de 2026, ya con el sistema hecho, comparando las historias entre sí con la escala 1, 2, 3, 5, 8 y con HU-10 (cancelar, 3 puntos) como referencia.
- **Sprint planificado:** el de la fase que la construyó, según la sección 15.2 del alcance.
- **Fecha real:** la de los commits en Git. Las fases F0 a F8 se hicieron del 11 al 14 de diciembre de 2026 y no en sprints de dos semanas (CAM-26).

## Resumen

| ID | Historia | Rol | Requisitos | Prioridad | Puntos (estimado) |
|---|---|---|---|---|---|
| [HU-01](#hu-01) | Crear una cuenta | Visitante | RF-01, RF-02 | M | 5 |
| [HU-02](#hu-02) | Ingresar y salir | Usuario con cuenta | RF-03, RF-04 | M | 5 |
| [HU-03](#hu-03) | Gestionar mi perfil | Cliente | RF-05, RF-06, RF-07 | S | 5 |
| [HU-04](#hu-04) | Consultar los horarios disponibles | Cliente | RF-08, RF-09, RF-10, RF-12 | M | 8 |
| [HU-05](#hu-05) | Recibir una alternativa | Cliente | RF-11, RF-13 | M | 3 |
| [HU-06](#hu-06) | Reservar una mesa | Cliente | RF-14, RF-15, RF-16, RF-17 | M | 8 |
| [HU-07](#hu-07) | Respetar los límites por cliente | Administrador | RF-22, RF-23 | M | 3 |
| [HU-08](#hu-08) | Ver mis reservas | Cliente | RF-18, RF-19 | M | 3 |
| [HU-09](#hu-09) | Modificar mi reserva | Cliente | RF-20 | M | 8 |
| [HU-10](#hu-10) | Cancelar mi reserva | Cliente | RF-21 | M | 3 |
| [HU-11](#hu-11) | Recibir avisos en la aplicación | Cliente | RF-24, RF-25, RF-26 | M | 5 |
| [HU-12](#hu-12) | Recibir correos de mi reserva | Cliente | RF-27, RF-28, RF-30 | S | 5 |
| [HU-13](#hu-13) | Responder el recordatorio | Cliente | RF-29 | S | 5 |
| [HU-14](#hu-14) | Ver las reservas del día | Personal de sala | RF-31, RF-39, RF-40 | M | 5 |
| [HU-15](#hu-15) | Registrar una reserva por teléfono | Personal de sala | RF-32 | M | 5 |
| [HU-16](#hu-16) | Confirmar, registrar la llegada o la inasistencia | Personal de sala | RF-33, RF-35, RF-36 | M | 8 |
| [HU-17](#hu-17) | Modificar o cancelar la reserva de un cliente | Personal de sala | RF-34 | M | 5 |
| [HU-18](#hu-18) | Cambiar una reserva de mesa | Personal de sala | RF-37 | S | 3 |
| [HU-19](#hu-19) | Atender los avisos del panel | Personal de sala | RF-38, RF-60 | S | 5 |
| [HU-20](#hu-20) | Ver las mesas por hora | Personal de sala | RF-41 | C | 3 |
| [HU-21](#hu-21) | Gestionar las mesas | Administrador | RF-42, RF-43, RF-44, RF-45 | M | 5 |
| [HU-22](#hu-22) | Configurar horarios, turnos y reglas | Administrador | RF-46, RF-47, RF-48 | M | 8 |
| [HU-23](#hu-23) | Cerrar fechas y bloquear mesas | Administrador | RF-45, RF-49, RF-50 | S | 5 |
| [HU-24](#hu-24) | Gestionar las cuentas | Administrador | RF-51, RF-52 | S | 5 |
| [HU-25](#hu-25) | Restablecer una contraseña | Administrador | RF-59 | S | 5 |
| [HU-26](#hu-26) | Ver y descargar reportes | Administrador | RF-53, RF-54, RF-55, RF-56 | S | 5 |
| [HU-27](#hu-27) | Consultar la auditoría | Administrador | RF-57, RF-58 | M | 5 |
| [HU-28](#hu-28) | Conocer el restaurante | Visitante | RF-61 | C | 3 |

Son 28 historias y 141 puntos (estimado). Los 61 requisitos funcionales tienen al menos una.

## Detalle

<a id="hu-01"></a>
### HU-01. Crear una cuenta

**Como** visitante, **quiero** crear una cuenta con mi nombre, correo, teléfono y contraseña, **para** reservar sin llamar al restaurante.

**Criterios de aceptación**
1. **Dado** que escribo datos válidos y una contraseña de 12 caracteres o más que no es predecible, **cuando** creo la cuenta, **entonces** quedo con la sesión abierta.
2. **Dado** que mi correo ya tiene una cuenta, aunque lo escriba con otras mayúsculas, **cuando** creo la cuenta, **entonces** el sistema la rechaza y me dice que el correo ya está registrado.
3. **Dado** que escribo una contraseña corta o predecible, como `Sirm2026/*/*/*`, **cuando** creo la cuenta, **entonces** el sistema la rechaza y me explica por qué.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-01, RF-02 | CU-01 | NEC-01, NEC-11 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026. La regla de la contraseña cambió el 13, 18 y 19-dic-2026 |

<a id="hu-02"></a>
### HU-02. Ingresar y salir

**Como** usuario con cuenta, **quiero** ingresar con mi correo y contraseña, y salir cuando termine, **para** que nadie más vea mis datos.

**Criterios de aceptación**
1. **Dado** que mi cuenta está activa, **cuando** escribo mi correo y mi contraseña correctos, **entonces** entro a la pantalla que corresponde a mi rol.
2. **Dado** que soy personal o administrador, **cuando** intento ingresar en la app, **entonces** la app me dice que es solo para clientes.
3. **Dado** que escribí 10 contraseñas incorrectas seguidas, **cuando** lo intento otra vez, aunque sea con la correcta, **entonces** el sistema me pide esperar 15 minutos.
4. **Dado** que soy cliente, **cuando** abro una dirección del personal o del administrador, **entonces** el sistema no me deja entrar.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-03, RF-04 | CU-02 | NEC-01, NEC-11 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026. La pausa por intentos, 18-dic-2026 |

<a id="hu-03"></a>
### HU-03. Gestionar mi perfil

**Como** cliente, **quiero** cambiar mis datos y mi contraseña, o eliminar mi cuenta, **para** tener mis datos al día y decidir sobre ellos.

**Criterios de aceptación**
1. **Dado** que cambio mi nombre o mi teléfono, **cuando** guardo, **entonces** el perfil muestra los datos nuevos.
2. **Dado** que escribo bien mi contraseña actual y una nueva válida, **cuando** la cambio, **entonces** la anterior deja de servir.
3. **Dado** que tengo una reserva próxima, **cuando** pido eliminar la cuenta, **entonces** el sistema me pide cancelarla antes.
4. **Dado** que no tengo reservas próximas, **cuando** elimino la cuenta, **entonces** mis datos se anonimizan y ya no puedo ingresar.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-05, RF-06, RF-07 | CU-10 | NEC-11 | S | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-04"></a>
### HU-04. Consultar los horarios disponibles

**Como** cliente, **quiero** ver las horas con mesa libre para una fecha, un número de personas y una zona, **para** elegir una hora que de verdad esté disponible.

**Criterios de aceptación**
1. **Dado** que hay mesas libres para mi grupo, **cuando** busco, **entonces** veo las horas cada 30 minutos, dentro de los turnos.
2. **Dado** que somos 4 y el local cierra a las 22:00, **cuando** busco para la cena, **entonces** la última hora es 20:30.
3. **Dado** que elijo un lunes, una fecha cerrada o una a más de 30 días, **cuando** busco, **entonces** no hay horarios y veo el motivo.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-08, RF-09, RF-10, RF-12 | CU-03 | NEC-02, NEC-10 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 8 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-05"></a>
### HU-05. Recibir una alternativa

**Como** cliente, **quiero** saber si la otra zona tiene horarios, o si mi grupo es muy grande, **para** no quedarme sin opciones.

**Criterios de aceptación**
1. **Dado** que no hay mesa en Interior, pero sí en Terraza, **cuando** busco en Interior, **entonces** el sistema me lo dice y solo cambia de zona si la elijo.
2. **Dado** que somos 11, **cuando** busco, **entonces** el sistema me indica el máximo de 10 y que contacte al restaurante.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-11, RF-13 | CU-03 | NEC-02 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-06"></a>
### HU-06. Reservar una mesa

**Como** cliente, **quiero** reservar la hora que elegí en pocos pasos, **para** tener mi mesa asegurada.

**Criterios de aceptación**
1. **Dado** que elegí una hora disponible, **cuando** confirmo, **entonces** la reserva queda Confirmada, con su código y la mesa más pequeña en la que cabemos.
2. **Dado** que otra persona tomó la última mesa mientras yo decidía, **cuando** confirmo, **entonces** mi reserva no se crea y puedo elegir otra hora.
3. **Dado** que inicié sesión, **cuando** reservo, **entonces** termino en 4 pasos o menos.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-14, RF-15, RF-16, RF-17 | CU-04 | NEC-01, NEC-03, NEC-10 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 8 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-07"></a>
### HU-07. Respetar los límites por cliente

**Como** administrador, **quiero** que un cliente no acumule reservas ni tenga dos a la misma hora, **para** que haya mesas para todos.

**Criterios de aceptación**
1. **Dado** que un cliente ya tiene 3 reservas activas, **cuando** pide la cuarta, **entonces** el sistema la rechaza e indica el máximo.
2. **Dado** que un cliente tiene una reserva a las 14:00, **cuando** pide otra para las 14:30 del mismo día, **entonces** el sistema la rechaza porque coinciden.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-22, RF-23 | CU-04 | NEC-10 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-08"></a>
### HU-08. Ver mis reservas

**Como** cliente, **quiero** ver mis reservas próximas y las pasadas, con su detalle, **para** recordar cuándo tengo que ir.

**Criterios de aceptación**
1. **Dado** que tengo reservas, **cuando** abro Mis reservas, **entonces** las próximas están separadas del historial y cada una muestra su estado.
2. **Dado** que escribo el código de la reserva de otra persona, **cuando** la abro, **entonces** el sistema responde que no la encuentra.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-18, RF-19 | CU-05 | NEC-04 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-09"></a>
### HU-09. Modificar mi reserva

**Como** cliente, **quiero** cambiar la fecha, la hora, las personas o la zona, **para** ajustar mis planes sin llamar.

**Criterios de aceptación**
1. **Dado** que faltan más de 2 horas y hay mesa en el nuevo horario, **cuando** guardo el cambio, **entonces** la reserva se actualiza y conserva su código.
2. **Dado** que no hay mesa en el nuevo horario, **cuando** guardo el cambio, **entonces** mi reserva original queda igual.
3. **Dado** que faltan menos de 2 horas, **cuando** intento modificarla, **entonces** el sistema me indica el plazo y que contacte al restaurante.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-20 | CU-06 | NEC-04 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 8 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-10"></a>
### HU-10. Cancelar mi reserva

**Como** cliente, **quiero** cancelar una reserva que no voy a usar, **para** liberar la mesa sin tener que llamar.

**Criterios de aceptación**
1. **Dado** que faltan 3 horas, **cuando** cancelo y lo confirmo, **entonces** la reserva queda Cancelada y su hora vuelve a ofrecerse.
2. **Dado** que falta 1 hora, **cuando** intento cancelar, **entonces** el sistema lo rechaza e indica el plazo de 2 horas.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-21 | CU-07 | NEC-04 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-11"></a>
### HU-11. Recibir avisos en la aplicación

**Como** cliente, **quiero** recibir un aviso cuando mi reserva se crea, cambia o se cancela, **para** saber siempre en qué estado está.

**Criterios de aceptación**
1. **Dado** que creo, modifico o cancelo una reserva, **cuando** termina la operación, **entonces** veo el resultado en la pantalla y aparece un aviso nuevo.
2. **Dado** que el personal cambia mi reserva, **cuando** abro mis avisos, **entonces** encuentro el cambio.
3. **Dado** que tengo un aviso sin leer, **cuando** lo marco, **entonces** queda como leído.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-24, RF-25, RF-26 | CU-04, CU-06, CU-07, CU-08, CU-14 | NEC-03 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 1 (API web), 2 (web) y 3 (API móvil y app) | API web y web, 11-dic-2026; API móvil y app, 13-dic-2026 |

<a id="hu-12"></a>
### HU-12. Recibir correos de mi reserva

**Como** cliente, **quiero** recibir un correo cuando mi reserva se crea, cambia o se cancela, **para** tener un comprobante fuera de la aplicación.

**Criterios de aceptación**
1. **Dado** que tengo cuenta, **cuando** creo, modifico o cancelo una reserva, **entonces** en un minuto se genera el correo simulado.
2. **Dado** que el correo no se puede generar, **cuando** creo la reserva, **entonces** la reserva existe igual y el correo se reintenta hasta 3 veces.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-27, RF-28, RF-30 | CU-04, CU-06, CU-07, CU-11 | NEC-03 | S | Backend (correo simulado) |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 3 | 12-dic-2026 |

<a id="hu-13"></a>
### HU-13. Responder el recordatorio

**Como** cliente, **quiero** recibir un recordatorio 24 horas antes, con un enlace para confirmar o cancelar, **para** no olvidar mi reserva.

**Criterios de aceptación**
1. **Dado** que mi reserva está Pendiente, **cuando** abro el enlace y pulso Confirmar asistencia, **entonces** pasa a Confirmada.
2. **Dado** que falta menos de 2 horas, **cuando** pulso Cancelar desde el enlace, **entonces** el sistema lo rechaza e indica el plazo.
3. **Dado** que cambié la hora de la reserva, **cuando** llega el momento del recordatorio, **entonces** recibo uno nuevo para la hora nueva.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-29 | CU-09, CU-11 | NEC-03 | S | Web y Backend |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 3 | 12-dic-2026 |

<a id="hu-14"></a>
### HU-14. Ver las reservas del día

**Como** personal de sala, **quiero** ver las reservas de hoy por hora y por mesa, con un resumen y filtros, **para** saber a quién espero y prepararme.

**Criterios de aceptación**
1. **Dado** que hay reservas hoy, **cuando** abro el panel, **entonces** las veo ordenadas por hora y por mesa, con el total de personas.
2. **Dado** que busco a un cliente, **cuando** filtro por nombre, fecha, estado o zona, **entonces** solo veo las que coinciden.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-31, RF-39, RF-40 | CU-12 | NEC-05 | M | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 11-dic-2026 |

<a id="hu-15"></a>
### HU-15. Registrar una reserva por teléfono

**Como** personal de sala, **quiero** registrar la reserva de quien llama o viene a pedirla, con cuenta o sin ella, **para** que todas estén en el mismo sistema.

**Criterios de aceptación**
1. **Dado** que el cliente no tiene cuenta, **cuando** escribo su nombre y teléfono, **entonces** la reserva queda Pendiente.
2. **Dado** que el cliente tiene cuenta, **cuando** lo busco y lo elijo, **entonces** la reserva queda a su nombre y recibe un aviso.
3. **Dado** que piden mesa para 11 personas o para dentro de una hora, **cuando** intento registrarla, **entonces** el sistema la rechaza y dice el motivo.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-32 | CU-13 | NEC-06 | M | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 11-dic-2026 |

<a id="hu-16"></a>
### HU-16. Confirmar, registrar la llegada o la inasistencia

**Como** personal de sala, **quiero** marcar lo que pasa con cada reserva, **para** que la mesa se libere a tiempo y el historial sea cierto.

**Criterios de aceptación**
1. **Dado** que una reserva está Pendiente, **cuando** la confirmo, **entonces** pasa a Confirmada.
2. **Dado** que el cliente llega el día de su reserva, **cuando** registro la llegada, **entonces** pasa a Completada.
3. **Dado** que pasaron 10 minutos de la hora, **cuando** marco No asistió, **entonces** el sistema lo rechaza por la tolerancia de 15 minutos.
4. **Dado** que pasaron 16 minutos, **cuando** marco No asistió, **entonces** la mesa se libera.
5. **Dado** que me equivoqué de estado, **cuando** lo corrijo, **entonces** queda el estado correcto y el cambio aparece en la auditoría.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-33, RF-35, RF-36 | CU-14 | NEC-06, NEC-07 | M | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 8 | 2 | 11-dic-2026 |

<a id="hu-17"></a>
### HU-17. Modificar o cancelar la reserva de un cliente

**Como** personal de sala, **quiero** cambiar o cancelar una reserva aunque falten menos de 2 horas, **para** resolver los pedidos que llegan por teléfono.

**Criterios de aceptación**
1. **Dado** que falta 1 hora, **cuando** cambio el número de personas, **entonces** la reserva se actualiza, si hay una mesa en la que quepan.
2. **Dado** que voy a cancelar, **cuando** no escribo el motivo, **entonces** el sistema me lo pide.
3. **Dado** que escribo el motivo, **cuando** cancelo, **entonces** queda guardado en la auditoría.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-34 | CU-15 | NEC-06 | M | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 11-dic-2026 |

<a id="hu-18"></a>
### HU-18. Cambiar una reserva de mesa

**Como** personal de sala, **quiero** pasar una reserva a otra mesa, **para** acomodar mejor la sala.

**Criterios de aceptación**
1. **Dado** que abro Cambiar mesa, **cuando** veo la lista, **entonces** solo aparecen mesas libres, en las que cabe el grupo y de la zona pedida.
2. **Dado** que elijo una, **cuando** guardo, **entonces** la reserva cambia de mesa y el cliente recibe un aviso.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-37 | CU-16 | NEC-07, NEC-10 | S | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | 2 | 11-dic-2026 |

<a id="hu-19"></a>
### HU-19. Atender los avisos del panel

**Como** personal de sala, **quiero** ver los clientes con inasistencias y las reservas en mesas fuera de servicio, **para** actuar antes de que llegue el cliente.

**Criterios de aceptación**
1. **Dado** que un cliente no asistió 3 veces en 90 días, **cuando** abro el panel, **entonces** aparece en el aviso y su cuenta sigue activa.
2. **Dado** que una mesa con reservas se desactiva, **cuando** abro el panel, **entonces** veo esas reservas con el motivo hasta que las cambio de mesa.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-38, RF-60 | CU-17 | NEC-07, NEC-10 | S | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | Inasistencias, 11-dic-2026; mesas fuera de servicio, 19-dic-2026 |

<a id="hu-20"></a>
### HU-20. Ver las mesas por hora

**Como** personal de sala, **quiero** ver en una cuadrícula qué mesas están ocupadas a cada hora, **para** encontrar un hueco rápido.

**Criterios de aceptación**
1. **Dado** que elijo una fecha, **cuando** abro Mesas por hora, **entonces** cada mesa y hora aparece libre, bloqueada o reservada.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-41 | CU-18 | NEC-05 | C | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | 2 | 12-dic-2026 |

<a id="hu-21"></a>
### HU-21. Gestionar las mesas

**Como** administrador, **quiero** crear, editar, activar y desactivar mesas, **para** que el sistema refleje el local.

**Criterios de aceptación**
1. **Dado** que creo una mesa de 4 en Terraza, **cuando** un cliente busca en Terraza, **entonces** la mesa se puede reservar.
2. **Dado** que una mesa tiene reservas futuras, **cuando** la desactivo, **entonces** el sistema me dice cuántas hay y me pide confirmar.
3. **Dado** que una mesa tiene reservas, **cuando** intento eliminarla, **entonces** el sistema no lo permite.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-42, RF-43, RF-44, RF-45 | CU-19, CU-21 | NEC-08, NEC-10 | M | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 12-dic-2026 |

<a id="hu-22"></a>
### HU-22. Configurar horarios, turnos y reglas

**Como** administrador, **quiero** cambiar el horario de atención, los turnos y los parámetros, **para** ajustar el local sin depender de un programador.

**Criterios de aceptación**
1. **Dado** que adelanto el último ingreso de la cena a las 19:30, **cuando** un cliente busca para la cena, **entonces** ya no aparece 20:00.
2. **Dado** que escribo un valor fuera del rango permitido, **cuando** guardo, **entonces** el sistema lo rechaza.
3. **Dado** que cambio la anticipación mínima, **cuando** un cliente busca para hoy, **entonces** los horarios respetan el valor nuevo.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-46, RF-47, RF-48 | CU-20 | NEC-08 | M | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 8 | 2 | 12-dic-2026 |

<a id="hu-23"></a>
### HU-23. Cerrar fechas y bloquear mesas

**Como** administrador, **quiero** cerrar un día o bloquear una mesa o todo el local por un tiempo, **para** no recibir reservas cuando no podemos atender.

**Criterios de aceptación**
1. **Dado** que hay reservas en la fecha que voy a cerrar, **cuando** la cierro, **entonces** el sistema me dice cuántas hay y me pide confirmar.
2. **Dado** que la fecha está cerrada, **cuando** un cliente busca ese día, **entonces** no hay horarios.
3. **Dado** que bloqueo solo unas horas, **cuando** un cliente busca ese día, **entonces** las demás horas siguen disponibles.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-45, RF-49, RF-50 | CU-19, CU-21 | NEC-08, NEC-10 | S | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 12-dic-2026 |

<a id="hu-24"></a>
### HU-24. Gestionar las cuentas

**Como** administrador, **quiero** crear, editar y desactivar cuentas del personal, y desactivar las de clientes, **para** decidir quién usa el sistema.

**Criterios de aceptación**
1. **Dado** que creo una cuenta del personal, **cuando** esa persona ingresa en la web, **entonces** ve el panel del personal.
2. **Dado** que desactivo una cuenta, **cuando** esa persona usa el sistema, **entonces** pierde el acceso, aunque tuviera la sesión abierta.
3. **Dado** que la cuenta es de un administrador, **cuando** intento desactivarla, **entonces** el sistema no lo permite.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-51, RF-52 | CU-22 | NEC-07, NEC-08, NEC-11 | S | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 12-dic-2026 |

<a id="hu-25"></a>
### HU-25. Restablecer una contraseña

**Como** administrador, **quiero** dar una contraseña temporal a quien olvidó la suya, **para** que pueda volver a ingresar.

**Criterios de aceptación**
1. **Dado** que un cliente o alguien del personal olvidó su contraseña, **cuando** la restablezco, **entonces** se genera una al azar, la veo una sola vez y le llega por correo simulado.
2. **Dado** que la cuenta es de un administrador, **cuando** intento restablecerla, **entonces** el sistema no lo permite.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-59 | CU-23 | NEC-11 | S | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | Fuera de los sprints planificados | 17 a 19-dic-2026 |

<a id="hu-26"></a>
### HU-26. Ver y descargar reportes

**Como** administrador, **quiero** ver las reservas, la ocupación, las cancelaciones y las inasistencias de un periodo, **para** tomar decisiones con datos.

**Criterios de aceptación**
1. **Dado** que elijo un periodo, **cuando** abro los reportes, **entonces** los totales coinciden con las reservas de esas fechas.
2. **Dado** que quiero trabajar los datos aparte, **cuando** pulso descargar, **entonces** obtengo un archivo CSV con las mismas filas.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-53, RF-54, RF-55, RF-56 | CU-24 | NEC-09 | S | Web |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | 12-dic-2026 |

<a id="hu-27"></a>
### HU-27. Consultar la auditoría

**Como** administrador, **quiero** saber quién creó, modificó o canceló cada reserva y cuándo, **para** aclarar un reclamo o un error.

**Criterios de aceptación**
1. **Dado** que una reserva cambió varias veces, **cuando** filtro por su código, **entonces** veo cada acción con la persona, la hora, el valor anterior y el nuevo.
2. **Dado** que alguien intenta cambiar o borrar un registro, **cuando** lo ejecuta en la base, **entonces** la base lo rechaza.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-57, RF-58 | CU-25 | NEC-12 | M | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 5 | 2 | Registro, 11-dic-2026; consulta, 12-dic-2026; protección, 19-dic-2026 |

<a id="hu-28"></a>
### HU-28. Conocer el restaurante

**Como** visitante, **quiero** ver el menú con precios de referencia, los eventos y los datos del local, **para** decidir si quiero reservar.

**Criterios de aceptación**
1. **Dado** que no he iniciado sesión, **cuando** abro el menú en la web, **entonces** veo los platos con su precio.
2. **Dado** que leo el horario publicado, **cuando** busco una mesa, **entonces** coincide con los horarios que se ofrecen.

| Requisitos | Casos de uso | Necesidades | Prioridad | Plataforma |
|---|---|---|---|---|
| RF-61 | CU-26 | Ninguna (CAM-19) | C | Web y Móvil |

| Puntos (estimado) | Sprint planificado | Fecha real |
|---|---|---|
| 3 | Fuera de los sprints planificados | 14-dic-2026; fotos, 17 y 18-dic-2026 |
