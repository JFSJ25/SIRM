# Manual de usuario: SIRM, Hermos Restobar

SIRM es el sistema de reservas de mesas de Hermos Restobar. Tiene dos aplicaciones:
- La **web**, para clientes, personal de sala y administrador.
- La **app de Android**, solo para clientes.

Las dos usan la misma información: una reserva hecha en la app se ve y se gestiona en la web, y al revés.

Cómo instalar y poner en marcha el sistema: [README](../README.md).

**Contenido**
1. [Cliente en la web](#1-cliente-en-la-web)
2. [Cliente en la app](#2-cliente-en-la-app)
3. [Personal de sala](#3-personal-de-sala)
4. [Administrador](#4-administrador)
5. [Reglas que conviene conocer](#5-reglas-que-conviene-conocer)
6. [Mensajes frecuentes](#6-mensajes-frecuentes)

---

## 1. Cliente en la web

Dirección en la demo: `http://localhost:4200`.

### Conocer el restaurante
Estas páginas se ven sin tener cuenta:
- **Menú:** los platos con su precio y, en algunos, una foto de referencia.
- **Eventos:** karaoke, música en vivo y celebraciones.
- **Acerca de** y **Contacto:** cómo es el local, dónde está y cómo comunicarte.
- **Políticas** y **Preguntas frecuentes:** al pie de la página.

El menú es solo informativo: no se piden platos desde el sistema.

### Crear una cuenta e ingresar
1. Pulsa **Ingresar** en la barra superior y luego **Crear cuenta**.
2. Escribe tu nombre completo, correo, teléfono y contraseña. La contraseña debe tener de 12 a 72 caracteres. Lo más fácil es una frase de varias palabras que solo tú conozcas, con espacios si quieres; no hace falta mezclar mayúsculas, números ni símbolos. No se aceptan las fáciles de adivinar, como `Hermos2026/*/*/*/*` o tu nombre con un año: tus datos, el nombre del restaurante, los años, las secuencias (`12345`) y las repeticiones no cuentan para llegar a 12. El ojo del campo muestra u oculta lo que escribiste.
3. Pulsa **Crear cuenta**. Quedas dentro del sistema.

Para volver a entrar: **Ingresar**, con tu correo y contraseña. Después de 10 contraseñas incorrectas seguidas hay que esperar 15 minutos, en la web y en la app. Para salir: **Salir**.

### Reservar una mesa
La reserva se hace en una sola pantalla y puede empezar en la página de inicio sin haber ingresado:
1. **Personas:** usa − y + (de 1 a 10). El título cambia con el grupo ("Mesa para ti", "Mesa para ti y tu pareja"… y desde 5, "Mesa para ti y tu familia"); el número exacto está junto a los botones.
2. **Día:** pulsa uno de los próximos días o elige **Otra fecha** en el calendario. Los lunes el restaurante está cerrado.
3. **Elige tu ambiente:** *Sin preferencia*, *Interior* o *Terraza*.
4. Pulsa **Ver horarios**. Si no habías ingresado, el sistema te lo pide y después vuelve a tu búsqueda.
5. Elige una hora. Las horas aparecen cada 30 minutos, separadas en mediodía y noche.
6. En **Revisa y confirma** puedes escribir una nota (alergias, silla para niño, máximo 200 caracteres). Pulsa **Confirmar reserva**.

La reserva queda **Confirmada** con un código como `RES-20261217-0003`. El restaurante asigna la mesa más pequeña en la que cabe tu grupo. Si en el ambiente que elegiste no queda lugar, el sistema te avisa si hay horarios en el otro; solo cambia de ambiente si tú lo eliges.

Para grupos de más de 10 personas hay que llamar al restaurante.

### Ver, modificar y cancelar
- **Mis reservas** muestra las **Próximas** y el **Historial**, con su estado.
- **Ver** abre el detalle.
- **Modificar** permite cambiar el día, la hora, las personas o el ambiente. Si el nuevo horario no está disponible, la reserva original queda igual.
- **Cancelar** pide confirmación y no se puede deshacer.
- Solo puedes modificar o cancelar **hasta 2 horas antes**. Después, llama al restaurante.

### Notificaciones
**Notificaciones** muestra un aviso por cada cambio en tus reservas: creada, modificada, cancelada o confirmada por el restaurante. Las nuevas llevan la marca **Nueva**; al marcarlas como leídas, la marca desaparece.

### Recordatorio por correo
Un día antes recibes un correo con un enlace. El enlace abre una página con dos botones: **Confirmar asistencia** o **Cancelar reserva**. Abrir la página no cambia nada; solo cuenta el botón que pulses. El enlace deja de funcionar a la hora de la reserva.

En la demo, los correos no se envían de verdad: se guardan como archivos en `backend/api-web/correos-simulados/`.

### Mi perfil
Con la sesión iniciada, la barra superior te saluda por tu nombre ("Hola, Ana"). Pulsa el saludo para abrir tu perfil.
- **Mis datos:** cambia tu nombre y teléfono. El correo no se cambia.
- **Cambiar contraseña:** escribe la actual y la nueva dos veces.
- **Eliminar mi cuenta:** primero cancela tus próximas reservas. Tus datos personales se borran y tu historial queda sin tu nombre. No se puede deshacer.

---

## 2. Cliente en la app

La app de Android hace lo mismo que la web para el cliente, con la misma cuenta. Se instala con el APK (ver README). Las cuentas de personal y de administrador no pueden ingresar en la app.

|                                         |                                                    |
| --------------------------------------- | -------------------------------------------------- |
| ![Ingreso](capturas_app/01-ingreso.png) | ![Reservar](capturas_app/02-reservar.png)        |

- **Ingresar** o **Crear cuenta** al abrirla. La sesión dura 7 días aunque cierres la app.
- Cuatro pestañas abajo:
  - **Reservar:** en 3 pasos. Primero eliges personas, ambiente y día (los próximos 7 días son botones; para otro día, **Otra fecha**) y pulsas **Ver horarios**. Luego eliges la hora y, por último, **Confirmar reserva**.
  - **Mis reservas:** próximas e historial. Al tocar una se abre su detalle, con **Modificar** y **Cancelar**.
  - **Avisos:** las notificaciones; un punto marca las nuevas.
  - **Perfil:** tus datos, cambiar contraseña, cerrar sesión y eliminar la cuenta.
- Tres iconos arriba, en **Reservar**: el **menú** con fotos y precios, los **eventos** y **el restaurante** (dónde está y cómo contactarlo).

| | | |
|---|---|---|
| ![Confirmada](capturas_app/05-confirmada.png) | ![Mis reservas](capturas_app/06-mis-reservas.png) | ![Avisos](capturas_app/07-avisos.png) |

Lo que no se puede deshacer (cancelar, eliminar la cuenta) se confirma en un diálogo antes de hacerse.

---

## 3. Personal de sala

Ingresa en la web con la cuenta que te creó el administrador. Entras al panel; el menú de la izquierda (en el celular, el botón de menú) tiene tres opciones.

### Reservas
Es la pantalla principal.
- **Arriba:** el resumen de hoy (reservas activas, personas esperadas, mesas reservadas y reservas por confirmar).
- **Reservas que necesitan atención:** aviso amarillo con las reservas cuya mesa se desactivó o se bloqueó, o cuya fecha se cerró. Dice el motivo, el teléfono del cliente y si hay otra mesa libre a esa hora. **Atender** deja en la lista solo esa reserva para usar **Más** → **Cambiar mesa**, **Modificar** o **Cancelar reserva**. El aviso desaparece solo cuando se resuelve. El cliente con cuenta recibe la notificación del cambio; a quien no tiene cuenta hay que llamarlo.
- **Alerta amarilla de inasistencias:** aparece si algún cliente acumula 3 inasistencias en 90 días. El cliente sigue activo: desactivarlo es decisión del administrador.
- **Filtros:** fecha (con las flechas para ir al día anterior o siguiente), estado, zona y cliente (nombre, teléfono o código). **Ver todas las fechas** quita el filtro de fecha.
- **Cada reserva** muestra la hora, la mesa, el cliente, el teléfono, las notas y el estado, con estos botones:

| Estado | Botones |
|---|---|
| Pendiente | **Confirmar**, **No asistió** |
| Confirmada | **Llegó**, **No asistió** |
| Completada | **Corregir: aún no llega**, **Corregir: no asistió** |
| No asistió | **Corregir: llegó** |

En **Más** están **Modificar** (fecha, hora, personas o zona, sin el límite de 2 horas), **Cambiar mesa** (muestra solo las mesas libres que sirven para ese grupo, zona y horario) y **Cancelar reserva** (pide el motivo).

Reglas de la sala:
- **Llegó** se marca el mismo día de la reserva.
- **No asistió** se puede marcar recién cuando pasaron 15 minutos de la hora de la reserva.
- Toda corrección queda registrada en la auditoría.

### Nueva reserva
Para quien llama por teléfono o viene al local:
1. Elige personas, día y zona, pulsa **Ver horarios** y elige la hora.
2. **Con cuenta:** busca al cliente por nombre, teléfono o correo y selecciónalo. **Sin cuenta:** escribe nombre y teléfono.
3. Indica **¿Cómo reservó?** (por teléfono o en el local) y, si hace falta, observaciones.
4. **Registrar reserva.**

La reserva nace **Pendiente**; se confirma desde **Reservas**. También exige 2 horas de anticipación: no sirve para quien llega sin reserva en ese momento. Los clientes sin cuenta no reciben correos ni avisos.

### Mesas por hora
Cuadrícula del día: una fila por mesa y una columna por franja horaria, con lo libre, lo reservado y lo bloqueado.

---

## 4. Administrador

El administrador tiene todo lo del personal (puede atender reservas) y además la configuración del local. El menú agrega **Resumen de hoy**, **Mesas y zonas**, **Horarios y reglas**, **Cierres y bloqueos**, **Personal**, **Clientes**, **Reportes** y **Auditoría**.

### Resumen de hoy
Las cifras del día y la agenda, con acceso directo a **Atender reservas**. Si hay reservas en mesas que no se van a usar, un aviso dice cuántas y lleva a resolverlas.

### Mesas y zonas
- **Nueva mesa:** número, capacidad y zona. **Editar mesa** cambia esos datos. No se puede bajar la capacidad si una reserva próxima ya no cabría.
- **Desactivar** deja de ofrecer la mesa. Si tiene reservas futuras, el sistema avisa cuántas son y pide confirmar; esas reservas **no** se cancelan solas: quedan en el aviso de **Reservas** hasta que se atiendan.
- **Eliminar mesa** solo funciona si la mesa nunca tuvo reservas; si tuvo, se desactiva.

### Horarios y reglas
- **Horario de atención:** apertura y cierre por día; un día se puede marcar cerrado.
- **Turnos de ingreso:** desde qué hora, hasta qué hora y para cuántas personas se aceptan reservas (por ejemplo, la cena de grupos de 7 a 10 termina a las 20:00).
- **Reglas de reserva:** intervalo entre horarios, duración según el grupo, anticipación mínima y máxima, plazo para que el cliente modifique o cancele, tolerancia de llegada, máximo de personas y de reservas activas, recordatorio, alerta de inasistencias, reintentos de correo y límite de contraseñas incorrectas al ingresar. Cada regla muestra su rango permitido.

Cualquier cambio vale de inmediato para las reservas nuevas, en la web y en la app.

### Cierres y bloqueos
- **Fechas cerradas:** feriados o cierres de día completo (**Cerrar fecha**).
- **Bloqueos:** una mesa o **Todo el restaurante**, entre dos fechas y, si se quiere, entre dos horas, con motivo (**Crear bloqueo**).

Igual que al desactivar una mesa, si hay reservas afectadas el sistema las lista, pide confirmar y las deja en el aviso de **Reservas** hasta que se atiendan. En una fecha cerrada no sirve cambiar de mesa: hay que modificar la fecha o cancelar.

### Personal
**Nueva cuenta** crea una cuenta de personal con una contraseña que cumpla la misma regla que la de los clientes. **Editar cuenta** cambia sus datos y, si se escribe, le asigna una contraseña nueva; nadie puede recuperar su contraseña por su cuenta. También se puede **Desactivar** o **Reactivar** cada cuenta, y **Restablecer contraseña** si alguien la olvidó: después de confirmar, el sistema le asigna una contraseña temporal al azar y se la envía por correo. La página sube hasta el aviso verde, que también la muestra, con el icono de copiar al lado. Cópiala en ese momento: no se puede volver a ver, aunque sí restablecer otra vez. Si prefiere otra, asígnasela con **Editar cuenta**.

### Clientes
Buscar por nombre, teléfono o correo y **Desactivar** o **Reactivar** la cuenta de un cliente. La tabla muestra el correo, que es el dato que distingue a dos clientes con el mismo nombre. Una cuenta desactivada no puede ingresar.

Si un cliente olvidó su contraseña o su ingreso está en pausa por varios intentos incorrectos, **Restablecer contraseña** le asigna una temporal al azar después de confirmar y se la envía por correo. El aviso verde también la muestra, una sola vez, con el icono de copiar al lado. Si el aviso dice que el correo no se pudo enviar, comunícasela por teléfono o en persona. Pídele que la cambie en **Mi perfil**.

### Reportes
Se elige un periodo (**Desde**, **Hasta**):
- reservas por día o por semana;
- ocupación por hora, con las horas pico;
- cancelaciones e inasistencias.

Cada reporte tiene **Descargar CSV**, que se abre en Excel.

### Auditoría
Cada acción sobre una reserva: quién la hizo, qué cambió (valor anterior y nuevo), cuándo y el motivo de la cancelación. Se filtra por código de reserva, por quién lo hizo y por fechas.

---

## 5. Reglas que conviene conocer

| Regla | Valor actual (lo cambia el administrador) |
|---|---|
| Días y horario | Martes a domingo, de 12:00 a 22:00. Lunes cerrado |
| Turnos de ingreso | Almuerzo 12:00–15:30 (1 a 10 personas); cena 18:00–20:30 (1 a 6); cena de grupos 18:00–20:00 (7 a 10) |
| Personas por reserva | De 1 a 10; una reserva ocupa una mesa, nunca se juntan mesas |
| Duración | 90 minutos hasta 6 personas; 120 minutos de 7 a 10 |
| Anticipación | Al menos 2 horas y como máximo 30 días |
| Modificar o cancelar (cliente) | Hasta 2 horas antes |
| Reservas activas por cliente | Máximo 3, sin dos a la misma hora |
| Tolerancia de llegada | 15 minutos |
| Recordatorio | 24 horas antes |

Estados de una reserva:
- **Pendiente:** registrada por el personal.
- **Confirmada:** la del cliente, o una pendiente ya confirmada.
- **Completada:** el cliente llegó.
- **No asistió.**
- **Cancelada.**

Las canceladas y las de "no asistió" liberan la mesa.

---

## 6. Mensajes frecuentes

| Mensaje | Qué hacer |
|---|---|
| "No hay horarios disponibles", a veces con "En Terraza sí hay horarios" (o Interior) | Elegir la otra zona u otro día |
| "El cliente ya tiene otra reserva activa en ese horario." | Elegir otra hora, o modificar la reserva que ya existe |
| "Se alcanzó el máximo de 3 reservas activas por cliente." | Esperar a que pase alguna o cancelar una |
| "Solo puedes modificar o cancelar hasta 2 horas antes. Contacta al restaurante." | Llamar al restaurante: el personal sí puede cambiarla |
| "No hay mesas disponibles en ese horario…" al confirmar | Otra persona tomó la última mesa al mismo tiempo; elegir otra hora |
| "Cancela tus próximas reservas antes de eliminar la cuenta." | Cancelarlas en **Mis reservas** y volver a intentarlo |
| "Solo se puede marcar la inasistencia cuando pasan 15 minutos de la hora reservada." | Esperar la tolerancia |
| El correo ya está registrado | Ingresar con esa cuenta |
| La app dice que la cuenta no es de cliente | El personal y el administrador usan la web |
| El enlace del recordatorio no es válido o ya venció | Entrar a **Mis reservas** |
