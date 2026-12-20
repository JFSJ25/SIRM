# Casos de uso y estados (E-06)

Resumen de quién hace qué en SIRM. El detalle de cada requisito (RF) y de cada regla (RN) está en [alcance_v4.md](../alcance_v4.md), secciones 6 y 7. Las historias (HU) están en [historias_usuario.md](historias_usuario.md).

## Actores

| Actor | Dónde trabaja | Qué hace |
|---|---|---|
| **Visitante** | Web y app | Crea una cuenta o ingresa. En la web también ve las páginas del restaurante y puede empezar la búsqueda de mesa |
| **Cliente** | Web y app | Reserva y gestiona sus propias reservas |
| **Personal de sala** | Web | Atiende las reservas del día |
| **Administrador** | Web | Configura el local y las cuentas. También puede atender reservas |
| **Tarea programada** | `api-web` | Cada minuto genera los correos simulados y los recordatorios |

**Cómo leer los diagramas**
- El rectángulo es el límite del sistema.
- La flecha con triángulo vacío indica que el administrador también es personal: hereda todos sus casos de uso.
- `«include»` quiere decir que un caso siempre usa al otro. Para reservar siempre se consultan los horarios.
- `«extend»` quiere decir que un caso puede continuar en otro. Desde Mis reservas se puede cancelar una.

## Visitante y cliente

![Casos de uso del visitante y el cliente](uml/casos_uso_cliente.svg)

Fuente: [casos_uso_cliente.puml](uml/casos_uso_cliente.puml). CU-26 en la app solo está disponible con la sesión abierta.

| Caso de uso | Historia | Requisitos | Reglas principales |
|---|---|---|---|
| [CU-01 Crear una cuenta](#cu-01) | HU-01 | RF-01, RF-02 | Correo único; contraseña de 12 a 72 caracteres que no sea predecible |
| [CU-02 Ingresar y salir](#cu-02) | HU-02 | RF-03, RF-04 | Pausa tras 10 contraseñas incorrectas (RNF-41); la app solo acepta clientes |
| [CU-03 Consultar horarios](#cu-03) | HU-04, HU-05 | RF-08 a RF-13 | Horario, turnos, duración y mesas libres (RN-03 a RN-07, RN-17) |
| [CU-04 Reservar una mesa](#cu-04) | HU-06, HU-07, HU-11, HU-12 | RF-14 a RF-17, RF-22 a RF-25, RF-27 | Mesa más pequeña en la que cabe el grupo; máximo 3 reservas activas (RN-11) |
| [CU-05 Ver mis reservas](#cu-05) | HU-08 | RF-18, RF-19 | Solo las propias (RN-16) |
| [CU-06 Modificar una reserva](#cu-06) | HU-09, HU-11, HU-12 | RF-20, RF-24, RF-25, RF-28 | Hasta 2 horas antes; si falla, la original no cambia (RN-08, RN-20) |
| [CU-07 Cancelar una reserva](#cu-07) | HU-10, HU-11, HU-12 | RF-21, RF-24, RF-25, RF-28 | Hasta 2 horas antes (RN-08) |
| [CU-08 Leer las notificaciones](#cu-08) | HU-11 | RF-26 | Solo las propias |
| CU-09 Responder el recordatorio | HU-13 | RF-29 | Desde el enlace del correo, siempre en la web |
| CU-10 Gestionar mi perfil | HU-03 | RF-05 a RF-07 | Para eliminar la cuenta no puede haber reservas próximas |
| CU-11 Generar correos y recordatorios | HU-12, HU-13 | RF-27 a RF-30 | Un correo fallido no afecta la reserva |
| CU-26 Conocer el restaurante | HU-28 | RF-61 | Contenido estático, sin reglas |

## Personal de sala y administrador

![Casos de uso del personal y del administrador](uml/casos_uso_personal.svg)

Fuente: [casos_uso_personal.puml](uml/casos_uso_personal.puml).

| Caso de uso | Historia | Requisitos | Reglas principales |
|---|---|---|---|
| [CU-12 Ver las reservas y el resumen del día](#cu-12) | HU-14 | RF-31, RF-39, RF-40 | — |
| [CU-13 Registrar una reserva](#cu-13) | HU-15 | RF-32 | Nace Pendiente; con cuenta o con nombre y teléfono |
| [CU-14 Confirmar, registrar llegada o inasistencia](#cu-14) | HU-11, HU-16 | RF-25, RF-33, RF-35, RF-36 | Tolerancia de 15 minutos (RN-13); la llegada, el mismo día (RN-18) |
| [CU-15 Modificar o cancelar la reserva de un cliente](#cu-15) | HU-17 | RF-34 | Sin el plazo de 2 horas; cancelar exige motivo (RN-09) |
| CU-16 Cambiar de mesa | HU-18 | RF-37 | Capacidad, zona y horario |
| CU-17 Atender avisos | HU-19 | RF-38, RF-60 | Inasistencias (RN-14) y mesas fuera de servicio (RN-26) |
| CU-18 Ver las mesas por hora | HU-20 | RF-41 | — |
| [CU-19 Gestionar mesas](#cu-19) | HU-21 | RF-42 a RF-45 | Una mesa con reservas no se elimina |
| [CU-20 Definir horarios, turnos y reglas](#cu-20) | HU-22 | RF-46 a RF-48 | Cada parámetro tiene su rango |
| CU-21 Cerrar fechas y bloquear mesas | HU-23 | RF-45, RF-49, RF-50 | Avisa las reservas afectadas antes de guardar |
| CU-22 Gestionar cuentas | HU-24 | RF-51, RF-52 | Personal y clientes; nunca la de un administrador |
| CU-23 Restablecer una contraseña | HU-25 | RF-59 | Temporal al azar, enviada por correo simulado |
| CU-24 Ver y exportar reportes | HU-26 | RF-53 a RF-56 | — |
| [CU-25 Consultar la auditoría](#cu-25) | HU-27 | RF-57, RF-58 | No se puede modificar (RN-21) |

Todos los requisitos tienen al menos un caso de uso.

## Especificación detallada

Se detallan los 15 casos de uso que cubren algún requisito de prioridad M. Los demás están resumidos en las tablas anteriores.

<a id="cu-01"></a>
### CU-01 Crear una cuenta

| | |
|---|---|
| **Actor** | Visitante |
| **Precondición** | No tiene una cuenta con ese correo |
| **Postcondición** | Cuenta de cliente activa y sesión abierta |
| **Plataforma** | Web y app |
| **Historias** | HU-01 |
| **Requisitos** | RF-01, RF-02 |
| **Reglas** | RN-16 |

**Flujo normal**
1. El visitante escribe su nombre, correo, teléfono y contraseña.
2. La pantalla comprueba el largo de la contraseña y que las dos coincidan.
3. El sistema revisa los datos y que la contraseña no sea predecible.
4. El sistema guarda la cuenta, con la contraseña cifrada, y abre la sesión.

**Flujos alternativos**
- **3a. El correo ya está registrado,** aunque cambien las mayúsculas: el sistema lo indica y no crea la cuenta (RF-02).
- **3b. La contraseña es corta, predecible o pasa de 72 bytes:** el sistema explica el motivo (RF-01).

<a id="cu-02"></a>
### CU-02 Ingresar y salir

| | |
|---|---|
| **Actor** | Visitante, Cliente, Personal o Administrador |
| **Precondición** | Tiene una cuenta activa |
| **Postcondición** | Sesión abierta: 8 horas en la web y 7 días en la app. Al salir, el token se borra |
| **Plataforma** | Web y app |
| **Historias** | HU-02 |
| **Requisitos** | RF-03, RF-04 |
| **Reglas** | RN-16 |

**Flujo normal**
1. La persona escribe su correo y su contraseña.
2. El sistema comprueba la contraseña y borra la cuenta de intentos fallidos.
3. El sistema abre la sesión y muestra la pantalla de su rol.
4. Cuando termina, la persona pulsa Salir.

**Flujos alternativos**
- **2a. El correo o la contraseña no coinciden:** el mismo mensaje en los dos casos, y se cuenta el intento.
- **2b. Hubo 10 intentos incorrectos seguidos:** el sistema pide esperar 15 minutos, también con la contraseña correcta (RNF-41).
- **2c. La cuenta está desactivada:** el sistema lo indica.
- **3a. Una cuenta de personal o de administrador ingresa en la app:** el sistema la rechaza (RF-04).

<a id="cu-03"></a>
### CU-03 Consultar horarios

| | |
|---|---|
| **Actor** | Cliente. Lo incluyen también los casos del personal CU-13 y CU-15 |
| **Precondición** | Sesión abierta. En la web, la búsqueda puede empezar antes de ingresar |
| **Postcondición** | Ninguna: solo consulta |
| **Plataforma** | Web y app |
| **Historias** | HU-04, HU-05 |
| **Requisitos** | RF-08 a RF-13 |
| **Reglas** | RN-03 a RN-07, RN-10, RN-17, RN-22 |

**Flujo normal**
1. El cliente elige personas, día y zona.
2. El sistema revisa el día, el tamaño del grupo, los turnos, la duración y las mesas libres.
3. El sistema muestra las horas, cada 30 minutos.

**Flujos alternativos**
- **2a. El día no se puede reservar** (lunes, fecha cerrada, pasada o a más de 30 días): el sistema dice el motivo (RF-12).
- **2b. El grupo pasa de 10:** el sistema indica el máximo y pide contactar al restaurante (RF-13).
- **3a. No hay horas en esa zona:** el sistema dice si hay en la otra y solo cambia si el cliente la elige (RF-11).

<a id="cu-04"></a>
### CU-04 Reservar una mesa

| | |
|---|---|
| **Actor** | Cliente |
| **Precondición** | Tiene una cuenta activa. En la web puede buscar antes de ingresar |
| **Postcondición** | Reserva Confirmada, con código y mesa; un aviso en la aplicación, un correo simulado y un registro en la auditoría |
| **Plataforma** | Web y app |
| **Historias** | HU-06, HU-07, HU-11, HU-12 |
| **Requisitos** | RF-14 a RF-17, RF-22 a RF-25, RF-27 |
| **Reglas** | RN-01 a RN-07, RN-10, RN-11, RN-15, RN-19, RN-21, RN-23, RN-25 |

**Flujo normal**
1. El cliente consulta los horarios (incluye CU-03).
2. El cliente elige una hora.
3. El sistema muestra el resumen y permite escribir una nota.
4. El cliente confirma.
5. El sistema vuelve a revisar las reglas, asigna la mesa más pequeña en la que cabe el grupo y guarda la reserva.
6. El sistema muestra la confirmación con el código.

**Flujos alternativos**
- **5a. Otra persona tomó la última mesa:** la reserva no se crea y el cliente elige otra hora (RN-01).
- **5b. El cliente ya tiene 3 reservas activas, o una a esa hora:** el sistema lo indica y no crea la reserva (RN-11, RN-25).
- **5c. La nota pasa de 200 caracteres:** el sistema lo indica (RN-23).

<a id="cu-05"></a>
### CU-05 Ver mis reservas

| | |
|---|---|
| **Actor** | Cliente |
| **Precondición** | Sesión abierta |
| **Postcondición** | Ninguna: solo consulta |
| **Plataforma** | Web y app |
| **Historias** | HU-08 |
| **Requisitos** | RF-18, RF-19 |
| **Reglas** | RN-16 |

**Flujo normal**
1. El cliente abre Mis reservas.
2. El sistema separa las próximas del historial, cada una con su estado.
3. El cliente abre una para ver su detalle.

**Flujos alternativos**
- **2a. No tiene reservas:** el sistema lo indica y ofrece reservar.
- **3a. El código es de otra persona:** el sistema responde que no la encuentra (RN-16).

<a id="cu-06"></a>
### CU-06 Modificar una reserva

| | |
|---|---|
| **Actor** | Cliente |
| **Precondición** | Tiene una reserva Pendiente o Confirmada, y faltan más de 2 horas |
| **Postcondición** | La reserva tiene los datos nuevos y el mismo código; hay un aviso, un correo simulado y un registro en la auditoría |
| **Plataforma** | Web y app |
| **Historias** | HU-09, HU-11, HU-12 |
| **Requisitos** | RF-20, RF-24, RF-25, RF-28 |
| **Reglas** | RN-05, RN-08, RN-20, RN-21, RN-25 |

**Flujo normal**
1. Desde una reserva próxima, el cliente elige Modificar.
2. El cliente cambia fecha, hora, personas o zona, y consulta los horarios (incluye CU-03).
3. El cliente elige una hora y guarda.
4. El sistema revisa el plazo y las reglas, busca una mesa y actualiza la reserva.
5. El sistema muestra el resultado.

**Flujos alternativos**
- **4a. Faltan menos de 2 horas:** el sistema indica el plazo y que contacte al restaurante (RN-08).
- **4b. No hay mesa en el nuevo horario:** la reserva original queda igual (RN-20).
- **4c. Coincide con otra reserva del mismo cliente:** el sistema lo indica (RN-25).

<a id="cu-07"></a>
### CU-07 Cancelar una reserva

| | |
|---|---|
| **Actor** | Cliente |
| **Precondición** | Tiene una reserva Pendiente o Confirmada, y faltan más de 2 horas |
| **Postcondición** | Reserva Cancelada y mesa libre; hay un aviso, un correo simulado y un registro en la auditoría |
| **Plataforma** | Web y app |
| **Historias** | HU-10, HU-11, HU-12 |
| **Requisitos** | RF-21, RF-24, RF-25, RF-28 |
| **Reglas** | RN-08, RN-12, RN-21 |

**Flujo normal**
1. Desde una reserva próxima, el cliente elige Cancelar.
2. El sistema pide confirmar.
3. El cliente confirma.
4. El sistema revisa el plazo, cancela la reserva y muestra el resultado.

**Flujos alternativos**
- **3a. El cliente no confirma:** la reserva queda igual.
- **4a. Faltan menos de 2 horas:** el sistema indica el plazo y que contacte al restaurante (RN-08).

<a id="cu-08"></a>
### CU-08 Leer las notificaciones

| | |
|---|---|
| **Actor** | Cliente |
| **Precondición** | Sesión abierta |
| **Postcondición** | El aviso marcado queda como leído |
| **Plataforma** | Web y app |
| **Historias** | HU-11 |
| **Requisitos** | RF-26 |
| **Reglas** | RN-16, RN-24 |

**Flujo normal**
1. El cliente abre sus avisos.
2. El sistema los muestra, del más nuevo al más antiguo, y distingue los no leídos.
3. El cliente marca uno como leído.

**Flujos alternativos**
- **2a. No tiene avisos:** el sistema lo indica.
- **3a. El aviso es de otra persona:** el sistema responde que no lo encuentra (RN-16).

<a id="cu-12"></a>
### CU-12 Ver las reservas y el resumen del día

| | |
|---|---|
| **Actor** | Personal de sala o Administrador |
| **Precondición** | Sesión abierta en la web |
| **Postcondición** | Ninguna: solo consulta |
| **Plataforma** | Web |
| **Historias** | HU-14 |
| **Requisitos** | RF-31, RF-39, RF-40 |
| **Reglas** | RN-16 |

**Flujo normal**
1. El personal abre el panel.
2. El sistema muestra las reservas de hoy por hora y por mesa, con el total de reservas, personas y mesas.
3. El personal cambia la fecha o filtra por estado, zona o cliente.
4. El sistema muestra las que coinciden.

**Flujos alternativos**
- **2a. No hay reservas:** el sistema lo indica.

<a id="cu-13"></a>
### CU-13 Registrar una reserva

| | |
|---|---|
| **Actor** | Personal de sala o Administrador |
| **Precondición** | Alguien pide una mesa por teléfono o en persona, con 2 horas de anticipación o más |
| **Postcondición** | Reserva Pendiente, con su origen y un registro en la auditoría; si el cliente tiene cuenta, recibe un aviso |
| **Plataforma** | Web |
| **Historias** | HU-15 |
| **Requisitos** | RF-32 |
| **Reglas** | RN-01 a RN-07, RN-10, RN-11, RN-24, RN-25 |

**Flujo normal**
1. El personal consulta los horarios (incluye CU-03) y elige una hora.
2. El personal busca la cuenta del cliente, o escribe su nombre y teléfono.
3. El personal indica si la pidió por teléfono o en persona, y guarda.
4. El sistema revisa las reglas, asigna la mesa y crea la reserva.

**Flujos alternativos**
- **2a. El cliente no tiene cuenta:** basta con nombre y teléfono, y no recibe avisos (RN-24).
- **4a. El grupo pasa de 10 o faltan menos de 2 horas:** el sistema dice el motivo (RN-05, RN-10).
- **4b. El cliente con cuenta llegó a su límite:** el sistema lo indica (RN-11).

<a id="cu-14"></a>
### CU-14 Confirmar, registrar llegada o inasistencia

| | |
|---|---|
| **Actor** | Personal de sala o Administrador |
| **Precondición** | Hay una reserva que no está Cancelada |
| **Postcondición** | La reserva tiene el estado nuevo, con un registro en la auditoría y un aviso al cliente con cuenta |
| **Plataforma** | Web |
| **Historias** | HU-11, HU-16 |
| **Requisitos** | RF-25, RF-33, RF-35, RF-36 |
| **Reglas** | RN-13, RN-15, RN-18, RN-21 |

**Flujo normal**
1. El personal busca la reserva en la lista del día.
2. El personal elige Confirmar, Llegó o No asistió.
3. El sistema comprueba que el cambio esté permitido y lo guarda.

**Flujos alternativos**
- **3a. Marca No asistió antes de los 15 minutos:** el sistema indica la tolerancia (RN-13).
- **3b. Registra la llegada otro día:** el sistema lo rechaza (RN-18).
- **3c. Se equivocó de estado:** elige Corregir, y la corrección también queda en la auditoría (RN-21).

<a id="cu-15"></a>
### CU-15 Modificar o cancelar la reserva de un cliente

| | |
|---|---|
| **Actor** | Personal de sala o Administrador |
| **Precondición** | La reserva está Pendiente o Confirmada y no ha terminado |
| **Postcondición** | Reserva modificada o Cancelada, con un registro en la auditoría y un aviso al cliente con cuenta |
| **Plataforma** | Web |
| **Historias** | HU-17 |
| **Requisitos** | RF-34 |
| **Reglas** | RN-09, RN-20, RN-21 |

**Flujo normal**
1. El personal busca la reserva.
2. Para modificarla, consulta los horarios (incluye CU-03), elige otra hora y guarda.
3. Para cancelarla, escribe el motivo y confirma.
4. El sistema aplica el cambio sin exigir el plazo de 2 horas.

**Flujos alternativos**
- **2a. No hay mesa en el nuevo horario:** la reserva original queda igual (RN-20).
- **2b. La hora nueva empieza en menos de 2 horas:** el sistema lo rechaza (RN-05). Cambiar solo las personas o la zona sí se puede.
- **3a. No escribe el motivo:** el sistema lo pide (RN-09).

<a id="cu-19"></a>
### CU-19 Gestionar mesas

| | |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Sesión abierta como administrador |
| **Postcondición** | La mesa queda creada, editada, activa, inactiva o eliminada, y cambia la disponibilidad |
| **Plataforma** | Web |
| **Historias** | HU-21 |
| **Requisitos** | RF-42 a RF-45 |
| **Reglas** | RN-02, RN-17, RN-26 |

**Flujo normal**
1. El administrador ve las mesas por zona.
2. El administrador crea una, o edita su número, capacidad o zona.
3. El administrador activa o desactiva una mesa.
4. El sistema guarda el cambio.

**Flujos alternativos**
- **2a. La capacidad nueva no alcanza para una reserva próxima:** el sistema lo rechaza.
- **3a. La mesa tiene reservas futuras:** el sistema dice cuántas y pide confirmar; luego aparecen en los avisos (RF-45, RN-26).
- **3b. Intenta eliminar una mesa con reservas:** el sistema no lo permite; solo se desactiva (RF-44).

<a id="cu-20"></a>
### CU-20 Definir horarios, turnos y reglas

| | |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Sesión abierta como administrador |
| **Postcondición** | Los valores nuevos se usan desde la siguiente consulta |
| **Plataforma** | Web |
| **Historias** | HU-22 |
| **Requisitos** | RF-46 a RF-48 |
| **Reglas** | RN-03 a RN-07, RN-11, RN-13 |

**Flujo normal**
1. El administrador abre Horarios y reglas.
2. El administrador cambia el horario de un día, un turno o un parámetro.
3. El sistema comprueba los valores y los guarda.

**Flujos alternativos**
- **3a. Un valor está fuera de su rango:** el sistema lo rechaza.
- **3b. La hora de cierre es anterior a la de apertura:** el sistema lo rechaza.

<a id="cu-25"></a>
### CU-25 Consultar la auditoría

| | |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Sesión abierta como administrador |
| **Postcondición** | Ninguna: solo consulta |
| **Plataforma** | Web |
| **Historias** | HU-27 |
| **Requisitos** | RF-57, RF-58 |
| **Reglas** | RN-21 |

**Flujo normal**
1. El administrador abre Auditoría.
2. El administrador filtra por reserva, usuario o fechas.
3. El sistema muestra quién hizo cada cambio, cuándo, y los valores anterior y nuevo.

**Flujos alternativos**
- **2a. Nada coincide:** el sistema lo indica.
- **Siempre:** nadie puede modificar ni borrar un registro (RN-21).

## Estados de una reserva

![Estados de una reserva](uml/estados_reserva.svg)

Fuente: [estados_reserva.puml](uml/estados_reserva.puml).

- **Activa** quiere decir Pendiente o Confirmada.
- Solo Cancelada es definitiva. Las correcciones las hace el personal y quedan en la auditoría.
- El cliente confirma una reserva Pendiente desde el enlace del recordatorio (RF-29).
- Las transiciones las controla `sp_actualizar_estado_reserva` (sección 7.1 del alcance).
