# Guion de la sustentación

Martes 12 de enero de 2027. Duración: **10 minutos**, con los 5 integrantes. Escrito para el equipo: qué dice cada uno, qué muestra y qué hacer si algo falla.

La demo larga, con todos los criterios, está en [guion_demo.md](guion_demo.md). Aquí solo hay tres cadenas completas.

## Reparto del tiempo

| Tiempo | Parte | Habla | Maneja |
|---|---|---|---|
| 0:00–1:00 | Problema, necesidades y arquitectura | Alex Granda | Diapositiva |
| 1:00–3:30 | Cadena 1. NEC-10: nunca dos reservas en la misma mesa | Juan Sánchez | Juan, la web; Joel, la app |
| 3:30–6:00 | Cadena 2. NEC-04: cambiar o cancelar hasta 2 horas antes | Joel Santana | Joel, la app |
| 6:00–8:30 | Cadena 3. NEC-07: llegada e inasistencia | Jaime García | Jaime, el panel del personal |
| 8:30–9:30 | Cambios gestionados y resultados de las pruebas | William Miranda | Diapositiva |
| 9:30–10:00 | Cierre | Alex Granda | Diapositiva |

William toma el tiempo y hace una seña a los 2:00 de cada cadena. Con esa seña se pasa directo a la prueba.

Cada cadena dura 2:30: 40 segundos de trazabilidad, 70 de demo y 40 de código y prueba.

## Preparación

### El día anterior (lunes 11)
1. Correr las cinco suites y guardar una captura de cada resultado.
2. Instalar el APK en el teléfono y comprobar que abre.
3. Hacer un ensayo completo con reloj. Conviene hacer otro antes, en la semana.
4. Grabar la pantalla de las tres demos. Es el plan B más seguro.

### El mismo día, una hora antes
1. En pgAdmin, crear de nuevo la base `sirm`: `schema.sql` y después `datos_prueba.sql`. Hay que cargarla ese día, porque las fechas se calculan al cargarla.
2. Arrancar `api-web`, `api-mobile` y la web, cada una en su terminal.
3. Conectar el teléfono y ejecutar `adb reverse tcp:3001 tcp:3001`. Proyectar su pantalla o usar el emulador.
4. Desactivar el bloqueo automático de la pantalla del teléfono y las notificaciones del PC.

### Diez minutos antes
**1. Preparar las reservas.** Ejecutar esto en pgAdmin, sobre `sirm`, entre las 06:30 y las 20:00. Crea dos reservas de Olga y una de Rosa Paz, con la hora ajustada al momento.

```sql
DO $$
DECLARE
    v_cliente  bigint := (SELECT id FROM usuarios WHERE correo = 'cliente15@sirm.test');
    v_personal bigint := (SELECT id FROM usuarios WHERE correo = 'personal1@sirm.test');
    v_ahora    timestamp := date_trunc('minute', fn_ahora_local());
    v_dia      date := (SELECT min(d)::date
                        FROM generate_series(v_ahora::date + 2, v_ahora::date + 4, interval '1 day') d
                        WHERE extract(dow FROM d) <> 1);   -- dos días después, sin contar el lunes
    v_reserva  json;
BEGIN
    -- 1. Olga (app): empieza dentro de una hora. Cancelarla se rechaza
    v_reserva := sp_crear_reserva_cliente(v_cliente, v_dia, '12:00', 8);
    UPDATE reservas SET fecha = v_ahora::date,
        hora_inicio = (v_ahora + interval '1 hour')::time, hora_fin = (v_ahora + interval '3 hours')::time
    WHERE id = (v_reserva ->> 'id')::bigint;

    -- 2. Olga (app): dentro de dos días. Se puede modificar y cancelar
    PERFORM sp_crear_reserva_cliente(v_cliente, v_dia, '19:00', 4);

    -- 3. Rosa Paz, sin cuenta: empezó hace 20 minutos y no llegó
    v_reserva := sp_crear_reserva_personal(v_personal, NULL, 'Rosa Paz', '0981234567', v_dia, '12:00', 8);
    PERFORM sp_actualizar_estado_reserva(v_personal, v_reserva ->> 'codigo', 'confirmada');
    UPDATE reservas SET fecha = v_ahora::date,
        hora_inicio = (v_ahora - interval '20 minutes')::time, hora_fin = (v_ahora + interval '40 minutes')::time
    WHERE id = (v_reserva ->> 'id')::bigint;
END;
$$;
```

**2. Dejar abierto, en este orden** (contraseña de todas las cuentas: `Sirm2026*`):

| # | Dónde | Qué queda en pantalla |
|---|---|---|
| 1 | Presentación | Diapositiva 1: problema y arquitectura |
| 2 | Navegador, ventana privada A: `cliente01` (Ana) | **Reservar**, 8 personas, miércoles 13, 13:00, en el paso **Confirmar reserva**, sin pulsarlo |
| 3 | App en el teléfono: `cliente15` (Olga) | Lo mismo: 8 personas, miércoles 13, 13:00, en **Confirmar reserva**, sin pulsarlo |
| 4 | Navegador, ventana privada B: `personal1` (Diego) | **Reservas**, en el día de hoy |
| 5 | Navegador, ventana privada C: `admin` (Andrea) | **Auditoría** |
| 6 | VS Code | `backend/schemas/schema.sql` en la línea 141; [DS-03](uml/ds03_concurrencia.svg), [DS-04](uml/ds04_modificar_cancelar.svg) y [DS-05](uml/ds05_personal.svg) |
| 7 | Tres terminales | Los comandos del plan B, escritos y sin ejecutar |

**Por qué 8 personas:** solo la mesa 18 recibe grupos de 7 a 10, así que es siempre "la última mesa". Los datos de prueba no la usan.

## El guion

### 0:00–1:00 · Problema, necesidades y arquitectura (Alex)

> Hermos Restobar anotaba sus reservas en una libreta y en WhatsApp. Eso causaba cuatro problemas: mesas prometidas dos veces, aforo sin control, clientes sin confirmación y nadie que supiera quién cambió una reserva.
>
> De ahí salen 12 necesidades y 61 requisitos funcionales, todos implementados y probados.
>
> La solución tiene una web para los tres roles y una app Android para el cliente. Cada una tiene su propia API. Las dos usan la misma base de datos, y ahí están las reglas del negocio. Por eso dan siempre el mismo resultado.
>
> Les mostramos tres necesidades, desde su origen hasta su prueba.

### 1:00–3:30 · Cadena 1: nunca dos reservas en la misma mesa (Juan)

| Paso | Elemento |
|---|---|
| Necesidad | NEC-10: que no existan dobles reservas ni sobrecupo |
| Requisito | RF-15 y RNF-07, con la regla RN-01 |
| Historia y caso de uso | HU-06 y CU-04 |
| Diseño | DS-03 y DC-01 |
| Plataforma | Web y app a la vez |
| Código | `fn_crear_reserva_interna` y la restricción `reservas_mesa_sin_solapamiento` |
| Prueba | CP-13: `coexistencia.test.js` |

**Trazabilidad (40 s), con DS-03 en pantalla**
> La necesidad más importante es la 10: que no haya dobles reservas. La recogen el requisito RF-15 y la regla RN-01. En el diseño es la secuencia DS-03: dos clientes piden la última mesa al mismo tiempo, cada uno por una API distinta.

**Demo (70 s)**
1. Juan: "Ana, en la web, y Olga, en la app, quieren la única mesa para 8, mañana a las 13:00. A las dos se les ofrece."
2. Juan cuenta "tres, dos, uno" y los dos pulsan **Confirmar reserva** a la vez.
3. Una pantalla muestra la reserva confirmada en la mesa 18. La otra dice "No hay mesas disponibles en ese horario. Elige otro horario u otra zona."

Puede ganar cualquiera de las dos. No importa cuál.

**Código y prueba (40 s), con `schema.sql`**
> Hay dos defensas. La primera es `LOCK TABLE`: la base atiende las reservas de una en una, y la segunda ya encuentra la mesa ocupada. La segunda es esta restricción: aunque alguien insertara a mano, la tabla no acepta dos reservas activas que se crucen en la misma mesa. El caso CP-13 lo repite de forma automática, también con 10 solicitudes a la vez.

### 3:30–6:00 · Cadena 2: cambiar o cancelar hasta 2 horas antes (Joel)

| Paso | Elemento |
|---|---|
| Necesidad | NEC-04: modificar o cancelar por sí mismo, dentro del plazo |
| Requisito | RF-20 y RF-21, con la regla RN-08 |
| Historia y caso de uso | HU-09 y HU-10; CU-06 y CU-07 |
| Diseño | DS-04 |
| Plataforma | App (y web, igual) |
| Código | `sp_modificar_reserva`, `sp_cancelar_reserva` y `fn_validar_plazo_cliente` |
| Prueba | CP-11 y CP-12: `modificar_cancelar.test.js` |

**Trazabilidad (40 s), con DS-04 en pantalla**
> El cliente quiere cambiar sus planes sin llamar: es la necesidad 4. Los requisitos 20 y 21 lo permiten hasta 2 horas antes. En la secuencia DS-04, el plazo lo revisa la base, no la app. Así la web y la app no pueden comportarse distinto.

**Demo (70 s), en la app con Olga**
1. **Mis reservas**: la de hoy empieza en menos de una hora. **Cancelar** y confirmar → "Solo puedes modificar o cancelar hasta 2 horas antes. Contacta al restaurante."
2. La del jueves 14 a las 19:00 → **Modificar** → 20:00 → guardar. Queda modificada, con el mismo código.
3. La misma → **Cancelar** → confirmar en el diálogo. Pasa al historial.

**Código y prueba (40 s)**
> Las 2 horas no están escritas en el código: son un parámetro que el administrador puede cambiar. Si en el nuevo horario no hay mesa, la reserva original queda intacta, porque todo es una sola transacción. Lo comprueban CP-11, a 3 horas y a 1 hora, y CP-12.

### 6:00–8:30 · Cadena 3: llegada e inasistencia (Jaime)

| Paso | Elemento |
|---|---|
| Necesidad | NEC-07: registrar la llegada y la inasistencia para liberar mesas |
| Requisito | RF-35 y RF-36, con las reglas RN-13 y RN-18 |
| Historia y caso de uso | HU-16 y CU-14 |
| Diseño | DS-05 y DC-03b |
| Plataforma | Web, en PC o tablet |
| Código | `StaffReservationCard` y `sp_actualizar_estado_reserva` |
| Prueba | CP-19 y CP-38: `estados.test.js` y `personal.test.js` |

**Trazabilidad (40 s), con DS-05 en pantalla**
> En hora pico, el personal necesita saber qué mesas se liberan: es la necesidad 7. Los requisitos 35 y 36 registran la llegada y la inasistencia. Hay una regla: la inasistencia solo se marca después de 15 minutos. Esto está solo en la web, porque el personal trabaja con una lista larga en una tablet o un PC.

**Demo (70 s), en el panel de Diego**
1. La lista de hoy sale por hora y por mesa. En la de las 13:00 → **Llegó** → Completada.
2. En la de las 20:00 → **No asistió** → "Solo se puede marcar la inasistencia cuando pasan 15 minutos de la hora reservada."
3. En la de Rosa Paz, que empezó hace más de 20 minutos → **No asistió** → aceptado, y la mesa queda libre.
4. Ventana de Andrea, **Auditoría**: el cambio de Rosa, con quién lo hizo y a qué hora.

Si la sustentación empieza después de las 20:00, el paso 2 ya no se rechaza: se explica con CP-19.

**Código y prueba (40 s)**
> Antes, el plan decía que el sistema marcaría la inasistencia solo. Lo cambiamos: la marca el personal. Es el cambio CAM-07. Los estados permitidos están en una sola rutina, y CP-19 prueba los 10 y los 16 minutos.

### 8:30–9:30 · Cambios y pruebas (William)

> Desde el primer parcial registramos 26 cambios, cada uno con su motivo y su impacto. Los más grandes: separamos la API en dos, llevamos las reglas a la base y dejamos todo en local, sin HTTPS.
>
> También registramos lo que no salió como estaba planeado: las fases se hicieron en pocos días y no en sprints de dos semanas, y no llevamos actas formales.
>
> En pruebas, 293 automáticas pasan en las cinco partes del sistema, y 48 casos cubren los requisitos. De los 41 requisitos de calidad, 34 se cumplen. Los otros 7 esperan la prueba con personas.

Si la prueba con personas ya se hizo, William cambia la última frase por el resultado.

### 9:30–10:00 · Cierre (Alex)

> Mostramos tres necesidades, y cada una se puede seguir hasta una prueba que pasa. Lo mismo vale para los 61 requisitos, en la matriz de trazabilidad. Lo que falta es ver a más personas usándolo. Gracias. Pueden preguntar por cualquier requisito.

## Plan B: si la demo falla en vivo

Regla general: si algo no responde en **10 segundos**, se pasa al plan B sin disculparse ni reiniciar nada. Los comandos tardan menos de 5 segundos y usan la base `sirm_pruebas`, así que no dañan los datos de la demo. No se ejecutan dos a la vez, porque comparten esa base.

| Cadena | Carpeta | Comando | Qué se señala |
|---|---|---|---|
| 1 | `backend/api-mobile` | `node --test --test-force-exit test/coexistencia.test.js` | `CP-13 y CA-02: dos clientes piden la última mesa a la vez, uno por cada API` |
| 2 | `backend/schemas` | `node --test --test-force-exit pruebas/modificar_cancelar.test.js` | `CP-11` y `CP-12` |
| 3 | `backend/schemas` | `node --test --test-force-exit pruebas/estados.test.js` | `CP-19` y `RN-18` |

| Problema | Qué hacer |
|---|---|
| El teléfono no conecta | La cadena 2 se hace en la web con `cliente15`: las pantallas y el mensaje son los mismos. La cadena 1 se hace con dos ventanas del navegador, y se aclara |
| Los dos no pulsan a la vez | No pasa nada: el segundo recibe el mismo mensaje. Se explica que CP-13 lo hace en el mismo instante |
| PostgreSQL o una API se cae | Video grabado el día anterior |
| No hay proyector | Capturas de [capturas_app](capturas_app) y los diagramas, en la pantalla de un portátil |
| Se acaba el tiempo en una cadena | Se salta el código y se dice solo el CP |

## Cadenas de respaldo

Para las preguntas. Cada integrante prepara una, además de la suya.

| Cadena | Prepara | Recorrido | Demo en 30 segundos |
|---|---|---|---|
| **NEC-08** Configurar sin un programador | William | NEC-08 → RF-47 → HU-22 / CU-20 → DS-07 → Web → `turnos_ingreso`, `fn_motivo_no_reservable` → CP-43 | Andrea: **Horarios y reglas**, último ingreso de la cena de 20:30 a 19:30. El cliente vuelve a buscar y la última hora es 19:30 |
| **NEC-01 y NEC-02** Reservar en la app | Joel | NEC-02 → RF-08 → HU-04 / CU-03 → DC-04 → App → `AvailabilityForm`, `fn_horarios_disponibles` → CP-02. Y NEC-01 → RF-14 → HU-06 / CU-04 → DS-01 → `sp_crear_reserva_cliente` → CP-01 | App: 2 personas, jueves, **Ver horarios**, una hora, **Confirmar reserva**. Son 3 pasos |
| **NEC-12** Saber quién cambió una reserva | Alex | NEC-12 → RF-57 → HU-27 / CU-25 → DS-04 y DC-01 → Web → `fn_auditar_reserva`, trigger `auditoria_solo_insercion` → CP-25 y CP-44 | Andrea: **Auditoría**, filtrar por el código de Rosa Paz |
| **NEC-11** Proteger el acceso | Jaime | NEC-11 → RF-04 → HU-02 / CU-02 → DS-06 → App → `autorizar.js` → CP-17 | App: ingresar con `personal1` → "Esta aplicación es solo para clientes. Usa la página web" |

## Preguntas probables

| Pregunta | Respuesta corta |
|---|---|
| ¿Por qué dos API y no una? | La app solo necesita lo del cliente. Con su propia API, no hay rutas de administración que proteger ahí, y su sesión puede durar 7 días. El costo es algo de código repetido. Las reglas no se repiten: están en la base |
| ¿Por qué las reglas están en la base? | Para escribirlas una sola vez. Si estuvieran en JavaScript, habría que repetirlas en las dos API y podrían quedar distintas |
| ¿Cómo evitan la doble reserva? | Con dos defensas: la base atiende las reservas de una en una, y una restricción de la tabla rechaza cualquier cruce. CP-13 lo prueba con las dos API a la vez |
| ¿`LOCK TABLE` no hace lento el sistema? | Cada reserva tarda milisegundos y es un solo restaurante. Las consultas no esperan. Con miles de reservas por minuto habría que bloquear solo la mesa |
| ¿Qué cambió desde el primer parcial? | 26 cambios registrados. Los principales: dos API, reglas en la base, inasistencia manual, correos simulados y todo en local |
| ¿Por qué no hay HTTPS? | Todo corre en el PC y con datos ficticios. Con un despliegue sería obligatorio. Está registrado como CAM-10 |
| ¿Por qué los correos son simulados? | Para no depender de un servicio externo en la demo. El contenido, los reintentos y el enlace del recordatorio son reales |
| ¿Por qué la app es solo para clientes? | El personal trabaja con listas y cuadrículas que necesitan una pantalla grande. Usa la web, también en una tablet |
| ¿Qué tomaron de ISO/IEC/IEEE 29148? | La estructura de la especificación, un criterio verificable por requisito, la lista de chequeo de validación y la trazabilidad. Es una referencia, no una certificación |
| ¿Qué requisito no está probado? | Los 61 funcionales tienen prueba. Faltan 7 de calidad que dependen de personas: aprendizaje, satisfacción y tiempos |
| ¿Por qué hay un menú si estaba excluido? | Es una página informativa, sin pedidos ni edición. Lo aclaramos en el alcance y lo registramos como RF-61 y CAM-19 |
| ¿Por qué el mínimo es de 12 caracteres y no de 15? | NIST pide 15. Bajamos a 12 por comodidad en el teléfono, y lo compensamos: se rechazan las predecibles y el ingreso se pausa tras 10 intentos |
| ¿Qué pasa si una mesa con reservas se daña? | Al desactivarla, el sistema dice cuántas reservas afecta. Después quedan en un aviso hasta que el personal las cambia de mesa (RF-60) |
| ¿Cómo sé que la web y la app dan lo mismo? | CP-46 hace la misma operación en las dos API y compara el resultado |
| ¿Qué mejorarían? | La prueba con personas, un enlace de un solo uso para la contraseña temporal y HTTPS si se publicara |

## Ensayo previo

El 19 de diciembre de 2026 se probaron las tres cadenas y los respaldos de NEC-08 y NEC-11 por medio de las API, con los datos de prueba, el script de preparación y el reloj fijado en el 12 de enero de 2027 a las 10:00. Todos los resultados y mensajes de este guion salieron de ahí.

Falta el ensayo del equipo, con las pantallas, el teléfono y el cronómetro.
