# Guion de pruebas con personas (RNF-12, RNF-13, RNF-29 y RNF-37 a RNF-40)

**Estado:** pendiente de realizar. Los resultados se llenan durante las pruebas; no se incluyen valores de ejemplo.

El Plan (sección 5) prevé esta prueba con compañeros que hacen de cliente y de personal.

| Requisito | Qué se mide | Dónde se anota |
|---|---|---|
| RNF-12 | Un cliente reserva en menos de 2 minutos | Prueba 1 |
| RNF-13 | El personal aprende el panel en menos de 30 minutos | Prueba 2 |
| RNF-29, RNF-40 | Satisfacción media de 4 o más, sobre 5 | Encuesta |
| RNF-37, RNF-38 | Tareas sin ayuda (90 % o más) y tiempos | Resumen de resultados |
| RNF-39 | Ningún dato inválido en la base | Revisión de la base |

## Organización

**Cuánto tiempo hace falta:** unos 15 minutos por cliente y 45 por persona del personal. Con 5 y 3 participantes son cerca de 3 horas y media, que se pueden repartir en varios días. Conviene terminar antes del 8 de enero de 2027, para pasar los resultados a la sustentación del 12.

**A quién invitar:** compañeros de otros grupos, familiares o amigos. No sirven los integrantes del equipo ni quien ya vio el sistema.

| Código | Papel | Cuenta | Equipo | Observa |
|---|---|---|---|---|
| C1 | Cliente | `cliente07@sirm.test` | Teléfono, app | *(completar)* |
| C2 | Cliente | `cliente08@sirm.test` | Teléfono, app | *(completar)* |
| C3 | Cliente | `cliente09@sirm.test` | Teléfono, app | *(completar)* |
| C4 | Cliente | `cliente10@sirm.test` | Computador, web | *(completar)* |
| C5 | Cliente | `cliente11@sirm.test` | Computador, web | *(completar)* |
| P1 | Personal | `personal1@sirm.test` | Tablet o PC, web | *(completar)* |
| P2 | Personal | `personal2@sirm.test` | Tablet o PC, web | *(completar)* |
| P3 | Personal | `personal1@sirm.test` | Tablet o PC, web | *(completar)* |

**Qué se lee al invitar:**
> Estamos probando un sistema de reservas para la universidad. Harás unas tareas cortas y responderás cinco preguntas. No guardamos tu nombre ni tus datos, usas una cuenta de prueba y puedes parar cuando quieras. ¿Aceptas participar?

**Qué llevar:** esta hoja, un cronómetro, el teléfono con la app y el PC con la web, las dos API y la base en marcha.

## Preparación
1. Inicia la API y la web, y comprueba que funcionan (ver `README.md`).
2. Usa los datos de prueba. Cada persona usa una cuenta distinta.
3. Participan personas que no hayan visto el sistema. Una persona del equipo observa y toma el tiempo.
4. Di al empezar: "Probamos el sistema, no a ti. Di en voz alta lo que piensas".
5. No ayudes. Si la persona se bloquea, anota dónde y da la pista más corta posible.

## Prueba 1: un cliente reserva (RNF-12)
**Meta:** menos de 2 minutos. **Participantes:** 5 o más. **Cuentas:** `cliente07@sirm.test` a `cliente11@sirm.test`, contraseña `Sirm2026*`.

Antes de empezar, comprueba en "Mis reservas" que la cuenta tenga menos de 3 reservas próximas. La persona empieza en el inicio con la sesión ya abierta.

**Tarea que se lee:** "Reserva una mesa para 4 personas en la terraza, para dentro de una semana, a la hora que prefieras. Pide una silla para niño". Si ese día es lunes, pide el martes.

**Tiempo:** empieza al terminar de leer la tarea y acaba cuando aparece "Tu reserva está confirmada".

| N.º | Fecha | Tiempo (min:s) | ¿Terminó sin ayuda? | Dónde dudó |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

**Se cumple si** todas las personas terminan en menos de 2 minutos. Resultado: ______

## Prueba 2: el personal aprende el panel (RNF-13)
**Meta:** menos de 30 minutos. **Participantes:** 3 o más. **Cuenta:** `personal1@sirm.test`, contraseña `Sirm2026*`, de preferencia en una tablet.

Para la tarea 5 hace falta una reserva confirmada de hoy. Antes de cada prueba, comprueba que haya una.

**Tiempo:** empieza con una explicación de 5 minutos como máximo y acaba al completar la última tarea.

1. Di cuántas reservas hay hoy y cuántas personas se esperan.
2. Registra una reserva por teléfono para Rosa Paz, 0981234567: 2 personas, mañana (si es lunes, el martes).
3. Busca esa reserva y confírmala.
4. Cámbiala de mesa.
5. Registra la llegada de un cliente de hoy. Luego corrígela, como si fuera un error.
6. Cambia la reserva de Rosa a 4 personas.
7. Cancélala, con el motivo "Llamó para cancelar".
8. Di qué clientes tienen varias inasistencias.
9. Muestra qué mesas están ocupadas mañana a las 19:00.

| N.º | Fecha | Tiempo total (min) | Tareas sin ayuda (de 9) | Tareas con dificultad |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

**Se cumple si** todas las personas completan las 9 tareas en menos de 30 minutos. Resultado: ______

## Encuesta, al terminar cada prueba (RNF-29 y RNF-40)
La persona responde sola, de 1 (nada de acuerdo) a 5 (muy de acuerdo):

1. Me resultó fácil hacer lo que me pidieron.
2. Entendí los textos y los mensajes.
3. El diseño me pareció agradable y ordenado.
4. Siempre supe qué hacer después.
5. Volvería a usar este sistema.

Anota también: "¿Qué fue lo más difícil?" y "¿Qué cambiarías?". No escribas nombres: usa C1 a C5 para los clientes y P1 a P3 para el personal.

| Persona | 1 | 2 | 3 | 4 | 5 | Media | Lo más difícil | Qué cambiaría |
|---|---|---|---|---|---|---|---|---|
| C1 | | | | | | | | |
| C2 | | | | | | | | |
| C3 | | | | | | | | |
| C4 | | | | | | | | |
| C5 | | | | | | | | |
| P1 | | | | | | | | |
| P2 | | | | | | | | |
| P3 | | | | | | | | |

**Se cumple si** la media de todas las respuestas es 4 o más. Para RNF-29 se mira además la media de la pregunta 3. Resultado: ______

## Revisión de la base (RNF-39)
Cuando terminen todas las pruebas, ejecuta en pgAdmin, sobre la base que usaron. Son consultas de solo lectura, y cada una debe devolver **0**. Cambia la fecha por el primer día de pruebas.

```sql
-- 1. Reservas activas solapadas en la misma mesa
SELECT count(*) FROM reservas a JOIN reservas b
  ON a.mesa_id = b.mesa_id AND a.id < b.id AND a.periodo && b.periodo
WHERE a.estado IN ('pendiente', 'confirmada') AND b.estado IN ('pendiente', 'confirmada');

-- 2. Reservas en una mesa más chica que el grupo
SELECT count(*) FROM reservas r JOIN mesas m ON m.id = r.mesa_id
WHERE m.capacidad < r.numero_personas;

-- 3. Reservas hechas durante las pruebas que no quedaron en la auditoría
SELECT count(*) FROM reservas r
WHERE r.creada_en >= 'AAAA-MM-DD'
  AND NOT EXISTS (SELECT 1 FROM auditoria a WHERE a.reserva_id = r.id AND a.accion = 'reserva_creada');

-- 4. Reservas completadas antes de su día
SELECT count(*) FROM reservas
WHERE estado = 'completada' AND fecha > fn_ahora_local()::date;
```

| Consulta | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Resultado | | | | |

Comprueba además que la reserva de cada persona esté en la base con los datos que pidió.

## Resumen de resultados
Con 5 clientes (1 tarea cada uno) y 3 personas del personal (9 tareas cada una) son 32 tareas. La meta del 90 % son 29.

| Requisito | Cálculo | Meta | Resultado | ¿Cumple? |
|---|---|---|---|---|
| RNF-12 | Tiempo más alto de la prueba 1 | Menos de 2 min | | |
| RNF-13 | Tiempo más alto de la prueba 2 | Menos de 30 min | | |
| RNF-37 | Tareas sin ayuda ÷ tareas totales × 100 | 90 % o más | | |
| RNF-38 | Los dos tiempos anteriores | Las de RNF-12 y RNF-13 | | |
| RNF-39 | Suma de las cuatro consultas | 0 | | |
| RNF-40 | Media de todas las respuestas | 4 o más | | |
| RNF-29 | Media de la pregunta 3 | 4 o más | | |

Al completarlo:
1. Pasa los resultados a [trazabilidad_iso9126.md](trazabilidad_iso9126.md) y cambia el estado de esas filas.
2. Actualiza el estado de los mismos requisitos en [srs_29148.md](srs_29148.md) (3.2) y los conteos de [trazabilidad_integral.md](trazabilidad_integral.md).
3. Cambia la frase de William en [guion_sustentacion.md](guion_sustentacion.md).

Si la prueba no se hace, estas filas siguen en **Pendiente** hasta que el equipo decida qué poner. Las tablas por persona quedan vacías.
