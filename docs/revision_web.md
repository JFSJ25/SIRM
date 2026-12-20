# Revisión de la web

Fecha: 12 de diciembre de 2026, con el alcance 4.6, secciones 6 y 9. Las dos tablas se actualizaron el 19 de diciembre (alcance 4.20) y los cambios posteriores están al final, por fecha. Solo la parte web; la app está en [revision_app.md](revision_app.md).

**Cómo se comprobó**
- **Base:** pruebas de `backend/schemas/pruebas`.
- **API:** pruebas de `backend/api-web/test`.
- **Navegador:** recorrido automatizado con los datos de prueba en Chrome, Edge y Firefox, usando las pantallas como lo haría cada rol.

## Requisitos funcionales

| ID | Requisito | Estado | Comprobación |
|---|---|---|---|
| RF-01 | Registro | Cumple | API `api.test.js`; navegador |
| RF-02 | Correo repetido | Cumple | API (CP-26); navegador, con `CLIENTE01@sirm.test` |
| RF-03 | Iniciar y cerrar sesión | Corregido | El panel de administración no tenía "Salir"; navegador |
| RF-04 | Acceso por rol | Cumple | API (CP-15, CP-16); navegador: `/admin` y `/personal` con otro rol llevan al inicio |
| RF-05 | Ver y editar el perfil | Cumple | API; navegador |
| RF-06 | Cambiar la contraseña | Cumple | API; navegador |
| RF-07 | Eliminar la cuenta | Cumple | Base `eliminar_cuenta.test.js`; API; navegador, con y sin reservas próximas |
| RF-08 | Buscar horarios | Cumple | API; navegador |
| RF-09 | Reglas de disponibilidad | Cumple | Base `disponibilidad.test.js`; API (CA-08) |
| RF-10 | Cada 30 minutos | Cumple | Base; navegador |
| RF-11 | Avisar si hay en la otra zona | Cumple | API; navegador: 8 personas en Interior sugiere Terraza |
| RF-12 | No ofrecer fechas que no valen | Cumple | Base; navegador: un lunes y a más de 30 días |
| RF-13 | Más de 10 personas | Cumple | API (CP-04); navegador, con el mensaje de contactar al restaurante |
| RF-14 | Crear una reserva | Cumple | Base; API; navegador |
| RF-15 | Mesa de menor capacidad suficiente | Cumple | Base (CP-01) |
| RF-16 | Nace confirmada y con código único | Cumple | Base; API; navegador |
| RF-17 | Pantalla de confirmación | Cumple | Navegador |
| RF-18 | Próximas e historial | Cumple | API; navegador |
| RF-19 | Detalle | Cumple | API; navegador |
| RF-20 | Modificar | Cumple | Base (CP-12); API; navegador |
| RF-21 | Cancelar hasta 2 h antes | Cumple | Base (CP-11); API; navegador |
| RF-22 | Sin reservas propias solapadas | Cumple | Base; navegador |
| RF-23 | Máximo 3 activas | Cumple | Base (CP-14) |
| RF-24 | Mensaje al crear, modificar o cancelar | Cumple | Navegador |
| RF-25 | Notificación en la aplicación | Cumple | API; navegador |
| RF-26 | Centro de notificaciones | Cumple | API; navegador |
| RF-27 | Correo al crear | Cumple | API `correos.test.js` (CA-09) |
| RF-28 | Correo al modificar o cancelar | Cumple | API `correos.test.js` (CA-09) |
| RF-29 | Recordatorio con enlace | Cumple | Base; API (CP-24); navegador, desde el archivo `.html` |
| RF-30 | Registro de envíos y reintentos | Cumple | API `correos.test.js` (CP-23) |
| RF-31 | Reservas del día | Cumple | API (CA-07); navegador |
| RF-32 | Reserva telefónica o presencial | Cumple | API (CP-18); navegador, con y sin cuenta |
| RF-33 | Confirmar | Cumple | API; navegador |
| RF-34 | Modificar o cancelar con motivo | Cumple | API; navegador |
| RF-35 | Registrar la llegada | Cumple | API; navegador |
| RF-36 | No asistió y correcciones | Cumple | API (CP-19); en el navegador, el rechazo antes de tiempo y la corrección |
| RF-37 | Cambiar de mesa | Cumple | Base; API; navegador |
| RF-38 | Alerta de inasistencias | Cumple | API (CP-20); navegador |
| RF-39 | Filtros | Corregido | Al cambiar un filtro, la lista anterior seguía activa y se podía actuar sobre otra reserva; navegador y `staff-reservations-page.spec.ts` |
| RF-40 | Resumen del día | Cumple | API; navegador |
| RF-41 | Cuadrícula de mesas | Corregido | Al cambiar la fecha mostraba un momento las mesas de la anterior; API; navegador |
| RF-42 | Crear, editar y listar mesas | Cumple | Base; API `admin.test.js`; navegador |
| RF-43 | Activar y desactivar mesas | Cumple | API; navegador |
| RF-44 | No eliminar una mesa con reservas | Cumple | API (CP-21); navegador |
| RF-45 | Advertir las reservas afectadas | Cumple | API; navegador, al desactivar y al cerrar una fecha |
| RF-46 | Horario por día | Cumple | API; navegador |
| RF-47 | Turnos | Cumple | API; navegador |
| RF-48 | Parámetros | Cumple | API; navegador, 15 editables con los dos nuevos |
| RF-49 | Fechas cerradas | Cumple | API; navegador |
| RF-50 | Bloqueos | Cumple | API (CP-22); navegador |
| RF-51 | Cuentas del personal | Cumple | API; navegador |
| RF-52 | Desactivar y reactivar clientes | Cumple | API; navegador |
| RF-53 | Reservas por día y semana | Cumple | Base; API `reportes.test.js`; navegador |
| RF-54 | Ocupación y horas pico | Cumple | API; navegador |
| RF-55 | Cancelaciones e inasistencias | Cumple | API; navegador |
| RF-56 | CSV | Cumple | API; navegador, descarga del reporte de ocupación |
| RF-57 | Auditar cada acción | Cumple | Base; API (CP-25) |
| RF-58 | Consultar la auditoría | Cumple | API; navegador, por usuario y por reserva |
| RF-59 | Restablecer una contraseña | Cumple | API `admin.test.js › RF-59`; `password-notice.spec.ts`, `admin-customers-page.spec.ts` y `admin-staff-page.spec.ts` |
| RF-60 | Aviso de reservas en mesas fuera de servicio | Cumple | API (CP-28); navegador, al desactivar una mesa y cambiar la reserva |

## Requisitos no funcionales

| ID | Requisito | Estado | Comprobación |
|---|---|---|---|
| RNF-01 | bcrypt | Cumple | API (CA-11) |
| RNF-02 | SQL parametrizado | Cumple | Lectura de los repositorios: lo único que se inserta en el texto es una lista fija de columnas |
| RNF-03 | Validación en cliente y servidor | Cumple | Campos obligatorios en los formularios; API y base |
| RNF-04 | Rol y propiedad en cada endpoint | Cumple | API (CP-15, CP-16). El del recordatorio es público y usa un token firmado |
| RNF-05 | El token vence | Cumple | Código: 8 h. El del recordatorio, a la hora de la reserva |
| RNF-06 | Datos mínimos y errores 500 genéricos | Cumple | Código (`errores.js`); la búsqueda de clientes devuelve el correo solo al administrador, no al personal |
| RNF-07 | Cero solapamientos | Cumple | CP-13 con conexiones simultáneas y, desde F6, con las dos APIs a la vez (`coexistencia.test.js`) |
| RNF-08 | Operaciones atómicas | Cumple | Base (CP-12) |
| RNF-09 | Un correo fallido no afecta la reserva | Cumple | API (CP-23) |
| RNF-10 | Respaldo y restauración | Cumple | Cerrado en F8: [respaldo.md](respaldo.md) |
| RNF-11 | Reservar en 4 pasos o menos | Cumple | 4 desde el ingreso: "Reservar mesa", "Ver horarios", elegir la hora y "Confirmar reserva". Si la búsqueda empieza en el inicio, los horarios aparecen al ingresar y quedan 2 |
| RNF-12 | Reservar en menos de 2 min | Pendiente | Prueba con personas: `guion_pruebas_usuarios.md` |
| RNF-13 | Aprender el panel en 30 min | Pendiente | Prueba con personas: `guion_pruebas_usuarios.md` |
| RNF-14 | Web responsiva | Cumple | Las páginas a 375, 820 y 1366 px de ancho, sin desbordes |
| RNF-15 | Errores claros y en español | Cumple | API; navegador |
| RNF-16 | Disponibilidad en 2 s o menos | Cumple | CP-27: 200 consultas de 10 usuarios a la vez con 97 reservas, 95 % en unos 30 ms (en local) |
| RNF-17 | Parámetros configurables | Cumple, con observación | API (CA-08). Ver la observación 1 |
| RNF-18 | Capas y reglas en la base | Cumple | Lectura del código |
| RNF-19 | Pruebas de reglas | Cumple | 54 pruebas de la base |
| RNF-20 | Integración continua | Cumple | Cerrado en F8: GitHub Actions corre las pruebas en cada push |
| RNF-21 | Chrome, Firefox y Edge | Cumple | Recorrido de los tres roles en los tres. Firefox fue el de Playwright, no el instalado en Windows. Repetido en Firefox después del rediseño (abajo) |
| RNF-22 | README y `.env.example` | Cumple | Revisado para lo que existe hoy |
| RNF-23 | Mismo resultado en web y móvil | Cumple | Cerrado en F6 y F7: `coexistencia.test.js` y [revision_app.md](revision_app.md) |
| RNF-24 | Un commit por tarea | Cumple | Historial de Git |
| RNF-41 | Pausa tras 10 contraseñas incorrectas | Cumple | `ingreso.test.js` y `coexistencia.test.js › RNF-41` |

RNF-25 a RNF-40 se agregaron al alcance después de esta revisión. Su estado está en [trazabilidad_iso9126.md](trazabilidad_iso9126.md).

## Corregido en esta revisión
1. El panel de administración no tenía botón "Salir".
2. En las reservas del personal, al cambiar un filtro se podía pulsar un botón de la lista anterior mientras llegaba la nueva. Ahora la lista se vacía y se descarta la consulta anterior. La cuadrícula de mesas tenía un problema parecido.
3. Si PostgreSQL se reiniciaba, la API se cerraba. Ahora lo anota en la consola y vuelve a conectarse.

## Rediseño
Después de esta revisión se rediseñó toda la web, sin cambiar rutas, APIs ni base. Se volvió a recorrer en Chrome y Edge: registro, reserva, modificación, cancelación, notificaciones y eliminar la cuenta; en el panel, registrar, confirmar, cambiar de mesa y cancelar. Todas las páginas se abrieron a 375, 820 y 1366 px, sin desbordes. En F8 se repitió en Firefox (abajo).

## Firefox después del rediseño (F8, 14 de diciembre de 2026)
Firefox 162 de Playwright. Firefox no está instalado en este equipo, igual que en la revisión anterior. La web corría en `ng serve` (4200) y `api-web` sobre `sirm_pruebas` con `datos_prueba.sql`, recién creada.

| Rol | Pasos | Resultado |
|---|---|---|
| Cliente | Crear cuenta; reservar (mañana, primera hora, confirmar): RES-20261215-0003; modificar a otra hora; cancelar con el diálogo; ver los tres avisos y marcar uno como leído; eliminar la cuenta (después ya no ingresa) | Bien |
| Personal | Registrar una reserva sin cuenta; verla en el día siguiente; confirmarla; cambiarla de mesa; cancelarla con motivo; abrir la cuadrícula de mesas | Bien |
| Administrador | Abrir resumen, mesas, horarios y reglas, cierres, clientes, personal, reportes y auditoría, sin mensajes de error | Bien |

Fueron 21 pasos, todos bien y sin errores en la consola. Además se abrieron 18 páginas de los tres roles a 375, 820 y 1366 px (54 vistas), ninguna con desborde horizontal.

**Observación:** con `npm start`, Firefox mostró en la consola `error loading dynamically imported module: /@ng/component?...` al entrar a algunas páginas, aunque las páginas funcionaron. Esa ruta es el reemplazo en caliente de componentes (HMR) del servidor de desarrollo de Angular. Con `ng serve --no-hmr` el mismo recorrido terminó sin ningún error, y la web compilada (`npm run build`) no incluye HMR. No afecta la demo.

## Fotos de los platos (17 de diciembre de 2026)
El menú y el inicio llevan fotos de los platos para llamar la atención del cliente, sin cambiar rutas, APIs ni base.
- **Origen:** 26 fotos de bancos libres (Wikimedia Commons y Flickr) con licencia CC BY, CC BY-SA, CC0 o de dominio público, escogidas para que se parezcan a los platos de la carta real (hamburguesa con tocino, costilla babyback con papas y ensalada, picaña, tomahawk, T-bone, fetuccini con camarón, cappuccino, etc.). Están en `public/fotos/` en WebP de 800 × 600; las del carrusel del inicio, aparte, en 1600 × 700 (`inicio-*.webp`). Autor, licencia y enlace de cada una, en `pages/public/menu-photos.ts`.
- **Menú:** cada sección abre con sus platos en foto, con el precio en una etiqueta amarilla como en la carta impresa del local (`.dish-photo`, en `styles.css`), y debajo sigue la lista completa. En el teléfono, dos fotos por fila. Al final, "Sobre las fotos" aclara que son de referencia y cita autor y licencia de cada una, como piden CC BY y CC BY-SA.
- **Inicio:** lo primero que se ve, antes de la búsqueda, es un carrusel (`pages/home/dish-carousel`) con cinco platos: costilla Hermos, mix picada, T-bone, fetuccini Hermos y cappuccino, cada uno con el nombre y el precio de `menu-data.ts`, y el botón "Ver el menú". Avanza solo cada 6 segundos y es circular (después de la última viene la primera). Tiene botón de pausa (WCAG 2.2.2), no avanza mientras el puntero o el foco del teclado están encima y empieza en pausa si el sistema pide reducir el movimiento. También se mueve con las flechas, los puntos, la rueda o el dedo, y la foto siguiente asoma por el borde. Probado en Chrome: pasó sola a la segunda foto, volvió de la última a la primera y en pausa no se movió en 13 segundos.

**Cómo se comprobó:** 54 pruebas de la web (`menu-page.spec.ts › opens each section with its dishes in photos…` y `dish-carousel.spec.ts`); un script comparó los platos con foto de `menu-data.ts` con los archivos de `public/fotos/` (26 y 26, sin faltantes ni sobrantes); capturas del inicio y del menú a 390, 820 y 1366 px, sin desbordes.

## Búsqueda en tono cercano (17 de diciembre de 2026)
- **Título según las personas:** "Mesa para ti", "Mesa para ti y tu pareja", "Mesa para ti, tu pareja y tu amigo", "Mesa para ti, tu pareja, tu amigo y tu ex" y, desde 5, "Mesa para ti y tu familia" (`partyTitle`, en `shared/format.ts`).
- **"Elige tu ambiente"** en lugar de "Zona" en la búsqueda del cliente, y "Sin preferencia de ambiente" en la ficha. El personal sigue viendo "Zona", como en el resto de su panel (`zoneLabel` y `anyZone`).
- **Accesibilidad:** el título ya no dice el número desde 5 personas, así que el número exacto se ve junto a − y + y se anuncia al lector de pantalla ("5 personas", `aria-live`). El título reserva el alto de su versión más larga: los botones quedan a la misma altura con 1 o con 6 personas (medido en Chrome a 390 y 1366 px), así nada salta al tocarlos. Se escribe "ti", sin tilde. Al cambiar, el título nuevo entra con un fundido corto (280 ms, sube 0,2 em); no se anima al abrir la página ni si el sistema pide reducir el movimiento (comprobado en Chrome con `getAnimations()`).

**Cómo se comprobó:** 58 pruebas de la web (`home-page.spec.ts` recorre los cinco títulos y el número anunciado; `new-reservation-page.spec.ts › speaks of "zona" to the staff…`).

**Corregido:** el botón + de la búsqueda (Reservar en la app, `/reservar` en la web, también para el personal) no tenía tope; dependía de que la API rechazara más de 10 personas (RF-13). Se notó cuando el título dejó de mostrar el número. Ahora se desactiva en 10 (RN-10), como ya hacía el del inicio de la web. Escribir un número mayor en el campo sigue llegando a la API, que responde con el máximo (`reservation-page.spec.ts › stops the + button at 10 people…`, en la web y en la app).

## Saludo con la sesión iniciada (17 de diciembre de 2026)
- **"Hola, Ana"** (solo el primer nombre) en la barra superior, con un ícono de persona. En pantalla ancha reemplaza a "Mi perfil", en el mismo lugar; con el menú plegado (menos de 1340 px) queda a la vista junto al botón del menú, sin abrirlo; en el teléfono (menos de 576 px) dice solo "Ana". Un nombre largo se corta con "…". Lleva al perfil; al personal y al administrador, a su panel.
- El saludo no toma los estilos de los enlaces del menú (`:not(.account)`): con ellos, la copia de la barra ancha no se podía ocultar al plegarse el menú y aparecían dos saludos, el de abajo estirado a todo el ancho. La línea de la página actual es propia del saludo (un `::after`), porque el subrayado del texto quedaba recortado por la caja que corta los nombres largos con "…" y solo se veía bajo el icono.
- Un nombre largo (**"Maximilianooo"**) se corta con "…" y cede espacio en lugar de empujar: los demás enlaces conservan su tamaño (`flex-shrink: 0`) y el saludo es el único que se encoge, con un mínimo que siempre deja ver las primeras letras. Antes el nombre tenía un ancho fijo y a 360–390 px la cabecera se salía hasta 49 px (el botón del menú quedaba fuera). De paso, los enlaces de la barra pasaron de 14 a 10 px de relleno lateral: con diez enlaces y el saludo la barra pedía unos 1000 px y solo había 958, así que "Hola, Ana" también salía recortado. Medido en Chrome de 320 a 1920 px, con nombre corto y largo: ninguna página se sale.
- En la barra ancha el saludo dispone de unos 79 px de texto, y "Hola, " se lleva 38. Si el primer nombre pasa de 4 letras se deja solo el nombre (`long` en el componente): "Alejandra" entero en vez de "Hola, Ale…". Con el menú plegado sobra espacio y ahí sigue el saludo completo. Solo un nombre de más de diez letras llega a cortarse ("Maximili…").
- **Accesibilidad:** el nombre accesible es "Hola, Ana, ir a mi perfil", que contiene el texto visible (WCAG 2.5.3). Las dos copias del enlace nunca se ven a la vez, así que el lector de pantalla y el tabulador encuentran una sola.
- **Corregido de paso:** a 320 px la página se salía de la pantalla. Bajo 400 px el nombre del restaurante se achica y bajo 360 px queda solo el logo (el nombre sigue para el lector de pantalla); en la carta, un precio largo pasa a dos líneas. Medido en Chrome a 320, 360, 375, 390, 414, 820, 1200, 1366 y 1440 px, con y sin sesión: ninguna página se sale.

**Cómo se comprobó:** 65 pruebas de la web (`site-header.spec.ts`, nueva).

## Fotos en Eventos y Acerca, y fondos con textura (18 de diciembre de 2026)
- **Eventos:** el karaoke abre con un micrófono que se funde con el verde de la banda; música en vivo, cumpleaños, reuniones familiares, eventos de empresa y menú de temporada llevan una foto cada uno. **Acerca:** costillas en la parrilla al abrir (en lugar del dibujo de la mesa) y una sección nueva, "Elige dónde sentarte", con la terraza y el interior.
- **Origen:** ocho fotos nuevas de Wikimedia Commons (CC BY y CC BY-SA), recortadas, en `public/fotos/` (`lugar-*` y `evento-*`); la de reuniones familiares es la del asado familiar de la carta. Son de referencia y la página lo dice: no muestran el local ni sus eventos. Datos en `pages/public/place-photos.ts`; los créditos usan `shared/photo-credits`, que también usa la carta.
- **Texturas** (`public/texturas/`, tres SVG propios de menos de 2 KB): papel en las bandas amarillas, tablas de madera en las verdes y mantel de cuadros en las rosadas, con un degradado suave. Son variables en `styles.css` (`--bg-gold`, `--bg-wood`, `--bg-wood-deep`, `--bg-tablecloth`). Se usan en el inicio, Acerca, Eventos, el ingreso y el registro. La barra superior, los formularios, las tablas, la carta, las políticas y los paneles del personal y del administrador siguen lisos, porque ahí se lee o se trabaja.

**Cómo se comprobó:** 71 pruebas de la web (`place-photos.spec.ts`, nueva: cada foto con su texto y su crédito) y capturas a 390, 1000 y 1440 px, sin desbordes. El contraste del texto se midió en Chrome sobre los píxeles del fondo (inicio, Acerca y Eventos, a 390, 1000 y 1440 px): el peor caso es 4,6 a 1. La medición encontró el título del karaoke sobre la foto a 1000 px (2 a 1), ya corregido.

## Reservas en mesas fuera de servicio (19 de diciembre de 2026)
- **Antes:** al desactivar, bloquear o cerrar con reservas, la advertencia salía una sola vez (RF-45). Si nadie las atendía, quedaban en una mesa que no se iba a usar.
- **Ahora (RF-60, RN-26):** un aviso en Reservas las muestra con el motivo y si hay otra mesa libre, hasta que se resuelven; cada una lleva además la etiqueta "Mesa fuera de servicio". En Resumen de hoy, una línea dice cuántas son.
- **Atender** filtra la lista por esa reserva y baja hasta ella: en la primera versión la lista quedaba fuera de la pantalla y parecía que el botón no hacía nada.

**Cómo se comprobó:** 76 pruebas de la web (`staff-reservations-page.spec.ts › warns about reservations on tables out of service…` y `admin-overview-page.spec.ts`, nueva) y un recorrido en Chrome contra `sirm_pruebas`: desactivar una mesa con 7 reservas, atender una y cambiarla de mesa (el aviso baja a 6). Sin desbordes a 390 px.

## Observaciones
1. La página de inicio muestra el horario de atención (12:00 a 22:00, martes a domingo) como texto fijo. Si el administrador lo cambia, la disponibilidad sí cambia, pero ese texto no. Corregirlo requiere una ruta pública nueva, que hoy está fuera del alcance.
