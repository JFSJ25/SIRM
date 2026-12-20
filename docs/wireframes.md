# Wireframes (E-08)

Esquemas de las pantallas de la web y de la app: qué hay en cada una, en qué orden y a dónde lleva. Muestran la estructura, no el diseño final; los colores y las fotos están en el [manual](manual_usuario.md) y en las [capturas de la app](revision_app.md#revisión-completa-en-android-19-de-diciembre-de-2026).

> **Cuándo se hicieron:** el 19 de diciembre de 2026, a partir de las pantallas ya construidas. Documentan el resultado; no son los bocetos previos al desarrollo.

**Cómo leerlos**
- Los números rojos se explican debajo de cada pantalla, con su requisito (RF).
- En negro, la acción principal o la opción elegida. Una caja con una cruz es una foto.
- Una caja con borde punteado es una aclaración, no un elemento de la pantalla. Excepción: en las mesas, una mesa inactiva o bloqueada.
- Los datos son de ejemplo.

**Contenido**
1. [Navegación](#1-navegación)
2. [Web: cliente](#2-web-cliente)
3. [Web: personal de sala](#3-web-personal-de-sala)
4. [Web: administrador](#4-web-administrador)
5. [App](#5-app)
6. [Pantallas sin wireframe](#6-pantallas-sin-wireframe)

---

## 1. Navegación

**Web.** Al ingresar, cada rol llega a su parte del sitio.

```mermaid
flowchart LR
    I["Inicio: buscar"] --> IN{"¿Ingresó?"}
    IN -- "Sí" --> H["Elegir la hora"]
    IN -- "No" --> L["Ingresar o crear cuenta"]
    L -- "Cliente" --> H
    H --> C["Revisar y confirmar"]
    C --> R["Reserva confirmada"]
    R --> M["Mis reservas"]
    M --> D["Detalle"]
    M --> MO["Modificar"]
    M --> CA["Cancelar"]
    L -- "Personal" --> P["Panel: Reservas"]
    L -- "Administrador" --> A["Panel: Resumen de hoy"]
    A --> P
    CO["Correo del recordatorio"] --> RE["¿Nos acompañas?"]
```

**App.** Todo parte de cuatro pestañas.

```mermaid
flowchart LR
    IN["Ingresar o crear cuenta"] --> B["1. Buscar"]
    subgraph Reservar
        B --> H["2. Elegir la hora"] --> C["3. Confirmar"] --> OK["Reserva creada"]
        B --> X["Menú, Eventos y El restaurante"]
    end
    OK --> MR["Mis reservas"]
    MR --> DE["Detalle"]
    DE --> MO["Modificar"]
    DE --> CA["Cancelar"]
    AV["Avisos"] --> DE
    PE["Perfil"]
```

---

## 2. Web: cliente

### Inicio
![Inicio](wireframes/web-01-inicio.svg)

1. Platos destacados. Avanzan solos y se pueden pausar.
2. El título cambia según el número de personas.
3. La búsqueda empieza aquí, sin haber ingresado (RF-08). Si hace falta ingresar, después se conserva.
4. Elegir un ambiente desde su descripción lo marca en la búsqueda.

### Ingresar y crear cuenta
![Ingresar y crear cuenta](wireframes/web-02-cuenta.svg)

1. Los errores salen sobre el botón. Tras 10 contraseñas incorrectas, el ingreso se pausa 15 minutos (RF-03, RNF-41).
2. La regla de la contraseña se marca mientras se escribe, y "Ver" la muestra (RF-01, RNF-01).

### Elegir la hora
![Horarios](wireframes/web-03-horarios.svg)

1. Los próximos 7 días son botones; para otro día, el calendario (RF-12).
2. Solo se muestran horas con mesa libre, cada 30 minutos (RF-09, RF-10).
3. Se sugiere el otro ambiente sin cambiarlo (RF-11).

### Revisar y confirmar
![Confirmar](wireframes/web-04-confirmar.svg)

1. Resumen y nota opcional antes de guardar (RF-14).
2. Confirmación con mesa, estado y código (RF-16, RF-17).

### Mis reservas
![Mis reservas](wireframes/web-05-mis-reservas.svg)

1. Próximas e historial (RF-18).
2. Ver, modificar o cancelar cada una (RF-19 a RF-21).
3. Cancelar se confirma en un diálogo, porque no se puede deshacer.

### Mi perfil
![Perfil](wireframes/web-06-perfil.svg)

1. El correo no se cambia (RF-05).
2. Para cambiar la contraseña se pide la actual (RF-06).
3. Eliminar la cuenta se confirma en un diálogo (RF-07).

### Notificaciones y recordatorio
![Notificaciones y recordatorio](wireframes/web-07-avisos.svg)

1. Un aviso por cada cambio en las reservas. Las nuevas llevan una marca (RF-25, RF-26).
2. Página del enlace del correo. Abrirla no cambia nada: cuenta el botón que se pulse (RF-29).

---

## 3. Web: personal de sala

Todas las pantallas del panel comparten el menú de la izquierda. En el celular, el menú se abre con un botón.

### Reservas del día
![Reservas del día](wireframes/web-08-reservas-del-dia.svg)

1. Reservas cuya mesa no se va a usar, con el motivo (RF-60). "Atender" filtra la lista por esa reserva.
2. Clientes con varias inasistencias (RF-38).
3. Filtros por fecha, estado, zona y cliente (RF-39).
4. El botón principal depende del estado: confirmar, registrar la llegada o corregir (RF-33, RF-35, RF-36).
5. En "Más" está lo menos frecuente: modificar, cambiar de mesa y cancelar (RF-34, RF-37).

### Nueva reserva
![Nueva reserva](wireframes/web-09-nueva-reserva.svg)

1. Es la misma búsqueda que usa el cliente.
2. Sin cuenta se piden nombre y teléfono. Con cuenta, se busca al cliente (RF-32).
3. La reserva nace Pendiente.

### Mesas por hora
![Mesas por hora](wireframes/web-10-mesas-por-hora.svg)

1. Cada estado tiene su propio relleno.
2. Una fila por mesa y una columna por media hora (RF-41). La pantalla real muestra las 18 mesas.

---

## 4. Web: administrador

### Resumen de hoy
![Resumen](wireframes/web-11-resumen.svg)

1. Acceso directo a las reservas del día (RF-40).
2. Aviso de reservas por resolver (RF-60).

### Mesas y zonas
![Mesas y zonas](wireframes/web-12-mesas.svg)

1. Crear una mesa con número, capacidad y zona (RF-42).
2. Antes de desactivar, se muestran las reservas afectadas (RF-45). La misma advertencia sale al cerrar una fecha o crear un bloqueo.
3. Editar, desactivar o eliminar cada mesa (RF-42 a RF-44).

### Horarios y reglas
![Horarios y reglas](wireframes/web-13-horarios-y-reglas.svg)

1. Horario por día de la semana (RF-46).
2. Turnos de ingreso según el tamaño del grupo (RF-47).
3. Cada regla muestra el rango permitido (RF-48).

### Cierres y bloqueos
![Cierres y bloqueos](wireframes/web-14-cierres.svg)

1. Días completos en que no se atiende (RF-49).
2. Una mesa o todo el restaurante, con horas opcionales (RF-50).

### Clientes y personal
![Cuentas](wireframes/web-15-cuentas.svg)

1. Desactivar, reactivar y restablecer la contraseña (RF-52, RF-59).
2. La contraseña temporal se muestra una sola vez y se puede copiar (RF-59).
3. Personal usa la misma estructura (RF-51).

### Reportes
![Reportes](wireframes/web-16-reportes.svg)

1. El periodo vale para los tres reportes (RF-53 a RF-55).
2. Las horas pico se destacan.
3. Cada reporte se descarga en CSV (RF-56).

### Auditoría
![Auditoría](wireframes/web-17-auditoria.svg)

1. Filtros por reserva, persona y fechas (RF-58).
2. Cada cambio, con el valor anterior y el nuevo (RF-57).

---

## 5. App

Solo para clientes. Las cuatro pestañas están siempre abajo.

### Cuenta
![Cuenta](wireframes/app-01-cuenta.svg)

1. Las cuentas de personal y de administrador se rechazan (RF-04).
2. Misma regla de contraseña que en la web (RF-01).
3. Eliminar la cuenta se confirma en un diálogo (RF-07).

### Reservar en 3 pasos
![Reservar](wireframes/app-02-reservar.svg)

1. Personas, día y ambiente en una sola pantalla (RF-08). Arriba están los accesos a Menú, Eventos y El restaurante.
2. Las horas aparecen debajo de la búsqueda (RF-09, RF-10).
3. Resumen, nota y confirmación (RF-14). Son 3 pasos desde el ingreso (RNF-11).

### Mis reservas
![Mis reservas en la app](wireframes/app-03-mis-reservas.svg)

1. Confirmación con el código y la mesa (RF-17).
2. Cada reserva trae sus tres acciones (RF-18).
3. Desde el detalle también se modifica o se cancela (RF-19 a RF-21).

### Cancelar y avisos
![Cancelar y avisos](wireframes/app-04-avisos.svg)

1. El diálogo repite qué reserva se cancela.
2. Un punto marca los avisos nuevos (RF-26).

### Menú, Eventos y El restaurante
![Contenido](wireframes/app-05-contenido.svg)

1. Cada sección del menú se despliega al tocarla.
2. Eventos, con fotos de referencia.
3. Cómo llegar y cómo comunicarse.

---

## 6. Pantallas sin wireframe

| Pantalla | Por qué |
|---|---|
| Modificar reserva (web y app) | Repite la búsqueda de horarios con los datos actuales |
| Detalle de la reserva (web) | Muestra el mismo resumen que la confirmación |
| Menú, Eventos, Acerca de, Contacto, Políticas y Preguntas frecuentes (web) | Son páginas de lectura, sin acciones del sistema |
