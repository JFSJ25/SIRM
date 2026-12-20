# Revisión de la app móvil

Fecha: 13 de diciembre de 2026, con el alcance 4.9, secciones 6, 9 y 11.2. La última revisión completa es la del [19 de diciembre](#revisión-completa-en-android-19-de-diciembre-de-2026), y de ahí son las capturas de [capturas_app](capturas_app). Solo la app (`frontend/mobile`); la web se revisó en [revision_web.md](revision_web.md).

**Cómo se comprobó**
- **Pruebas automáticas:** `frontend/mobile/src/app/**/*.spec.ts` (`npm test -- --watch=false`): 32 pruebas en la primera revisión, 43 el 19 de diciembre.
- **API móvil:** las pruebas de `backend/api-mobile/test`, que ya cubren las mismas rutas desde el servidor.
- **Navegador:** la app servida en `http://localhost:8100` contra `api-mobile` en el 3001.
- **Android:** APK de depuración instalado en el emulador (ver abajo).

## Pasos para reservar (RNF-11)

Desde el ingreso, **3 pasos**:

1. **Buscar:** en la pestaña "Reservar" se eligen personas, zona y día y se pulsa "Ver horarios".
2. **Elegir la hora** entre las ofrecidas.
3. **Confirmar reserva** (las observaciones son opcionales).

Después de la primera búsqueda, cambiar las personas, la zona o el día vuelve a consultar solo, sin pulsar nada más. Lo comprueba `reservation-page.spec.ts › creates the reservation in 3 steps and shows what the API saved (RNF-11)`. La web necesita 4 (o 2 si la búsqueda empieza en el inicio): la app entra directo a la búsqueda al ingresar.

## Requisitos funcionales del cliente

| ID | Requisito | Estado | Comprobación |
|---|---|---|---|
| RF-01 | Registro con contraseña de 12 a 72 caracteres | Cumple | `password-input.spec.ts` (misma regla y mensaje que la API); pantalla "Crear cuenta" con los requisitos marcándose y el botón de ver u ocultar |
| RF-02 | Correo repetido | Cumple | La API responde 409 y la pantalla muestra su mensaje |
| RF-03 | Ingresar y cerrar sesión | Cumple | `auth.service.spec.ts`; `sign-in-page.spec.ts`; en el perfil, "Cerrar sesión" |
| RF-04 | Solo clientes | Cumple | `sign-in-page.spec.ts › shows the message of the API when the account is not a customer` (CP-17); la app no tiene pantallas de personal ni de administración |
| RF-05 | Ver y editar el perfil | Cumple | `profile-page.spec.ts › shows the account and saves the new name and phone` |
| RF-06 | Cambiar la contraseña | Cumple | `profile-page.spec.ts › does not send a weak password` |
| RF-07 | Eliminar la cuenta | Cumple | `profile-page.spec.ts` (3 pruebas: con el diálogo aceptado, rechazado y con reservas próximas) |
| RF-08 | Buscar horarios | Cumple | `reservation-page.spec.ts`; `reservations.service.spec.ts` |
| RF-10 | Cada 30 minutos | Cumple | Los horarios son los que devuelve `fn_horarios_disponibles`; la app no los calcula |
| RF-11 | Avisar si hay en la otra zona | Cumple | `reservation-page.spec.ts › suggests the other zone without changing the one asked for` |
| RF-12 | No ofrecer fechas que no valen | Cumple | El calendario no deja elegir días pasados (`min`); lo demás lo decide la base |
| RF-13 | Más de 10 personas | Cumple | `reservation-page.spec.ts › shows the message of the API when the party is too big` |
| RF-14 a RF-17 | Crear la reserva y ver la confirmación | Cumple | `reservation-page.spec.ts › creates the reservation in 3 steps…` (código, mesa y estado tal como los devuelve la API) |
| RF-18 | Próximas e historial | Cumple | `my-reservations-page.spec.ts › separates upcoming reservations from the history` |
| RF-19 | Detalle | Cumple | Página de detalle con el resumen y las acciones |
| RF-20 | Modificar | Cumple | `edit-reservation-page.spec.ts` (2 pruebas, incluida la de CP-12) |
| RF-21 | Cancelar | Cumple | `my-reservations-page.spec.ts` (3 pruebas: aceptando el diálogo, rechazándolo y con el plazo vencido) |
| RF-24 | Mensaje al crear, modificar o cancelar | Cumple | Pantalla de confirmación, aviso al cancelar y mensajes de error de la API |
| RF-25, RF-26 | Notificaciones en la app | Cumple | `notifications-page.spec.ts › marks a notification as read and reads the list again` |

Las reglas (RF-09, RF-15, RF-16, RF-22, RF-23, RF-57) las aplica la base y ya están probadas en `backend/schemas/pruebas`: la app no las repite.

## Requisitos no funcionales

| ID | Requisito | Estado | Comprobación |
|---|---|---|---|
| RNF-01 | Contraseña de 12 a 72 caracteres, no predecible, y ver u ocultar | Cumple | `password-input.spec.ts`; en Android, `Hermos2026/*/*/*/*` se rechaza con el mensaje de la API; el componente `shared/password-input` se usa en registro y en perfil |
| RNF-03 | Validación en el cliente | Cumple | La contraseña y la confirmación se revisan antes de enviar; el resto lo valida la API |
| RNF-05 | Token de 7 días en el dispositivo | Cumple | `auth.service.spec.ts`: se guarda en `localStorage` y un 401 cierra la sesión y vuelve al ingreso |
| RNF-11 | Reservar en 4 pasos o menos | Cumple | 3 pasos (arriba) |
| RNF-15 | Errores claros y en español | Cumple | La app muestra el `mensaje` de la API tal cual; `api-error.ts` |
| RNF-26 | HTTP/JSON según la sección 11.2 | Cumple | `reservations.service.spec.ts` compara cada ruta y método con `api-mobile.http` |
| RNF-29 | Estilo coherente con la web | Cumple | `theme/variables.css` traduce la paleta de `frontend/web/src/styles.css` a variables de Ionic: verde manglar en barras y botones, amarillo en lo destacado y en el estado "Pendiente" |
| RNF-30 | Accesibilidad básica | Cumple | Cada campo tiene `label`; los botones de icono llevan `aria-label`; los mensajes usan `role="alert"` o `role="status"` |
| RNF-41 | Pausa tras 10 contraseñas incorrectas | Cumple | Lo decide la base: `api-mobile/test/ingreso.test.js` y `coexistencia.test.js › RNF-41`. La app muestra el mensaje de la API |

## Rediseño (14 de diciembre de 2026)

La app se rediseñó para que se vea como la web, sin cambiar rutas, API ni pasos (siguen siendo 3):
- Faltaba cargar `padding.css` de Ionic, así que `ion-padding` no hacía nada y el contenido iba pegado al borde. Ahora está en `angular.json`.
- Barra superior amarilla con el logo, pestaña activa con una píldora amarilla y botones sin mayúsculas.
- Reservar: "Mesa para cuatro" con la mesa vista desde arriba, los próximos 7 días como botones y el calendario completo solo en "Otra fecha"; las horas, agrupadas en "Al mediodía" y "Por la noche".
- La ficha de la reserva (confirmación, detalle y modificación), Mis reservas con el día en un bloque amarillo, Avisos con un punto en los nuevos y Perfil en tres bloques.

**Cómo se comprobó:** las 33 pruebas de la app (`reservation-page.spec.ts` agrega la del título y los días) y un recorrido en el navegador a tamaño de teléfono (390 px) contra `api-mobile` sobre `sirm_pruebas`: crear cuenta, reservar en 3 pasos, elegir otra fecha en el calendario, modificar, cancelar con el diálogo, marcar un aviso como leído y cerrar sesión. Las cuatro pestañas se abrieron a 360 y 412 px sin desbordes. **En Android:** APK regenerado (`npm run android` y `gradlew assembleDebug`) e instalado en el emulador Pixel 7 (Android 16), contra `api-mobile` sobre `sirm_pruebas`. Con `cliente05` se ingresó, se reservó en 3 pasos (4 personas, Terraza, **RES-20261218-0003**), se eligió otro día en el calendario, se modificó a 3 personas, se canceló con el diálogo, se marcó un aviso como leído y se cerró la sesión. Todo funcionó.

Corregido después, con un APK nuevo probado en el mismo emulador:
- **"Elegir otra hora" perdía la búsqueda:** el formulario volvía al día de hoy, a 2 personas y sin zona, y desaparecían la mesa y los horarios. Ahora empieza con lo elegido y vuelve a consultar (`reservation-page.spec.ts › keeps the search and the times when going back…`). En el emulador se conservaron 4 personas, el jueves 17, Terraza, la mesa y los horarios.
- **Mayúsculas del diálogo de Ionic:** "Volver" y "Cancelar reserva" ahora van sin mayúsculas, como el resto de la app. El diálogo se abrió y se cerró con "Volver", sin cancelar nada.

## Fotos de los platos (17 de diciembre de 2026)

Las mismas 26 fotos de la web (ver `revision_web.md`), copiadas en `public/fotos/` con sus créditos en `pages/menu/menu-photos.ts`, porque la app no importa código de la web:
- **La carta:** cada sección, aun plegada, muestra la foto de su primer plato. Al abrirla, sus platos con foto van en una tira que se desliza de lado (la siguiente asoma por el borde), con el precio en una etiqueta amarilla, y debajo la lista completa. Al final, "Sobre las fotos" con autor y licencia de cada una.
- **Reservar:** bajo la búsqueda, una tarjeta con la foto de la costilla y "Mira la carta" lleva a la carta. No agrega pasos a la reserva.

**Cómo se comprobó:** 36 pruebas de la app (`menu-page.spec.ts`, nueva, y `reservation-page.spec.ts › invites to see the menu…`) y capturas a 390 px contra `api-mobile` sobre `sirm_pruebas`.

## Búsqueda en tono cercano (17 de diciembre de 2026)

Los mismos títulos que la web ("Mesa para ti" … "Mesa para ti y tu familia", `partyTitle` en `shared/format.ts`) y "Elige tu ambiente" en lugar de "Zona". El título pasó a ocupar todo el ancho de la franja amarilla, con los botones y la mesa debajo: al lado de la mesa se partía en seis líneas. Reserva dos líneas, así los botones no se mueven al cambiar de 1 a 4 personas, y el número exacto queda en el campo entre − y +. Al cambiar, el título nuevo entra con un fundido corto (280 ms, sube 0,2 em); no se anima al abrir la página ni si el sistema pide reducir el movimiento. Comprobado con 36 pruebas (`reservation-page.spec.ts › names the party…`, también con 6 personas) y capturas a 390 px.

**Corregido:** el botón + de la búsqueda (Reservar en la app, `/reservar` en la web, también para el personal) no tenía tope; dependía de que la API rechazara más de 10 personas (RF-13). Se notó cuando el título dejó de mostrar el número. Ahora se desactiva en 10 (RN-10), como ya hacía el del inicio de la web. Escribir un número mayor en el campo sigue llegando a la API, que responde con el máximo (`reservation-page.spec.ts › stops the + button at 10 people…`, en la web y en la app).

## Saludo con la sesión iniciada (17 de diciembre de 2026)

"Hola, Ana" (primer nombre) sobre la franja amarilla de Reservar, la primera pantalla al ingresar. No va en la barra superior porque a 360 px ya lleva el logo y dos íconos. Comprobado con 38 pruebas (`reservation-page.spec.ts › greets the customer…`) y una captura a 360 px.

## Prueba en Android (13 de diciembre de 2026: CA-01, CA-12, RNF-21, RNF-23, RNF-35)

APK de depuración (`frontend/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, 5 MB) instalado con `adb install -r` en el emulador. Las dos APIs y la web corrían a la vez en el PC: `api-web` en el 3000, `api-mobile` en el 3001 y la web en el 4200, todas sobre la base `sirm`.

**Dónde se instaló**
| Emulador | Resultado |
|---|---|
| Android 16 (API 36, Pixel 7) | Funciona. Con este se hizo todo el recorrido |
| Android 10 (API 29, Pixel 4) | El APK se instala y la app arranca, pero la pantalla queda en blanco. El WebView que trae esa imagen del emulador es Chrome 74 y Angular 22 solo admite desde Chrome 109; esa imagen no tiene Play Store, así que su WebView no se puede actualizar. En un teléfono real con Android 10 el WebView sí se actualiza desde Play Store. `minSdkVersion` es 26, de modo que la instalación en Android 10 o superior está comprobada |

**Recorrido (CA-01)**
1. Ingreso con `cliente01@sirm.test` → la app abre la pestaña "Reservar".
2. 4 personas, jueves 17 de diciembre, sin preferencia → "Ver horarios": la API devolvió 12:00 a 15:30 y 18:00 a 20:30, cada 30 minutos, que son los turnos de la base.
3. 19:00 → "Revisa y confirma" → "Confirmar reserva": **RES-20261217-0003**, mesa 7, Interior, Confirmada. Tres pasos desde el ingreso.
4. "Mis reservas" la muestra en "Próximas"; "Avisos" muestra la notificación de la reserva creada.
5. Modificar y cancelar: ver abajo.

**Web y app a la vez (CA-12, RNF-23 y RNF-35)**
1. En la web (puerto 4200), el mismo cliente ve **RES-20261217-0003**, la reserva hecha en el teléfono, con los mismos datos, y la modifica a las 20:00.
2. En la app, al volver a "Mis reservas" aparece **20:00 a 21:30** y en "Avisos", el aviso "Reserva modificada".
3. Desde la app se cancela con el diálogo de Ionic ("¿Cancelar esta reserva? … No se puede deshacer"); la lista muestra "La reserva RES-20261217-0003 fue cancelada".
4. En la web, esa reserva aparece en el historial como **Cancelada**.
5. Al revés: en la web se crea **RES-20261219-0003** (sábado 19, 13:30, mesa 1) y la app la muestra sin tocar nada más que entrar a la pestaña.
6. Desde la app se modifica esa misma reserva a las 13:00 y la pantalla muestra "Tu reserva fue modificada" con la mesa y el estado que devolvió la base.

Las dos aplicaciones, cada una con su API, dieron el mismo resultado sobre los mismos datos.

## Probar en un teléfono real

La API corre en el PC, así que el teléfono tiene que llegar a él. La dirección se configura en un solo archivo: la constante `servidor` de `frontend/mobile/src/app/core/api.ts`.

**Forma normal: por cable USB (`adb reverse`)**

1. En el teléfono, activar las opciones de desarrollador y la **depuración por USB**, y conectarlo al PC.
2. En el PC: `adb devices` (debe aparecer el teléfono) y luego
   `adb reverse tcp:3001 tcp:3001`
   Con eso, `localhost:3001` dentro del teléfono es el puerto 3001 del PC. Hay que repetirlo cada vez que se reconecta el cable.
3. Con `servidor = 'localhost'` (como está), `npm run android`, `cd android && gradlew assembleDebug` y `adb install -r app/build/outputs/apk/debug/app-debug.apk`.
4. Tener `api-mobile` corriendo en el PC (`npm run dev`).

Funciona en cualquier red, también sin Wi-Fi ni datos, y no depende de la IP ni del Firewall de Windows. Sirve igual con el emulador.

**Sin cable: por Wi-Fi**

1. Teléfono y PC en la misma red Wi-Fi.
2. Ver la IP del PC con `ipconfig` ("Dirección IPv4" del adaptador Wi-Fi; el router la puede cambiar) y escribirla en `servidor`.
3. Permitir el puerto 3001 en el Firewall de Windows, una sola vez, en PowerShell **como administrador**:
   `New-NetFirewallRule -DisplayName "SIRM api-mobile 3001" -Direction Inbound -Protocol TCP -LocalPort 3001 -Profile Any -Action Allow`
   El perfil `Any` cubre las redes marcadas como públicas, que es como Windows marca una Wi-Fi nueva y donde bloquea todo lo entrante. En la red de casa conviene además ponerla como privada (Configuración → Red e Internet → Wi-Fi → la red → "Red privada").
4. Generar e instalar el APK igual que arriba, y comprobar desde el navegador del teléfono que `http://<IP>:3001/` responde. Si no responde, es la red o el firewall, no la app. Muchas redes de institución o públicas aíslan los dispositivos entre sí y no dejan pasar esta conexión.

En el emulador, `servidor` va en `10.0.2.2` (así ve el emulador el localhost del PC) o se usa también `adb reverse`.

La app ya permite HTTP sin cifrar (`cleartext` en `capacitor.config.ts`) y `api-mobile` escucha en todas las interfaces del PC, así que no hace falta cambiar nada más.

## Fotos en Eventos y El restaurante, y fondos con textura (18 de diciembre de 2026)

Lo mismo que la web (ver `revision_web.md`), en versión corta: fotos de karaoke, música en vivo, cumpleaños y menú de temporada en Eventos; costillas, terraza e interior en El restaurante, con sus créditos al final. Las franjas amarillas llevan la textura de papel, y el menú de temporada, el mantel de cuadros (`--bg-gold` y `--bg-tablecloth` en `theme/variables.css`). Las tarjetas y los formularios siguen lisos. Comprobado con 40 pruebas (`place-photos.spec.ts`, nueva) y capturas en Chrome a 390 px con la API simulada. El 19 de diciembre se vio en Android 16 (abajo).

## El restaurante sale del perfil (18 de diciembre de 2026)

"El restaurante" (dónde estamos y cómo contactarnos) pasó de Perfil a la barra superior de Reservar, como un icono de ubicación junto al del menú y al de eventos; Perfil queda solo con la cuenta. "La carta" se llama ahora **Menú**, como en la web, también en la dirección (`/menu`). Los tres iconos tienen nombre para el lector de pantalla (`aria-label`).

**Cómo se comprobó:** 41 pruebas de la app (`reservation-page.spec.ts › links to the menu, the events and where we are…`) y capturas en Chrome a 390 y 320 px.

## Revisión completa en Android (19 de diciembre de 2026)

Se repitió el recorrido porque la app cambió desde el 13 de diciembre: diseño, fotos, saludo, iconos y contraseñas. APK nuevo (6,9 MB) en el emulador Pixel 7 con Android 16 (WebView 158), con `adb reverse`. `api-web`, `api-mobile` y la web corrían a la vez sobre `sirm_pruebas` con los datos de prueba.

| Paso | Resultado |
|---|---|
| Ingresar con `personal1` (CP-17) | Rechazado: "Esta aplicación es solo para clientes…" |
| Ingresar con `cliente01` | Abre Reservar con "Hola, Ana" |
| Reservar en 3 pasos (RNF-11) | 4 personas, martes 22, Terraza, 19:00 → **RES-20261222-0003**, mesa 11, Confirmada. Horarios cada 30 minutos, de 12:00 a 15:30 y de 18:00 a 20:30 |
| La web la ve y la modifica (CA-12) | Pasó a las 20:00. La app mostró 20:00 a 21:30 y el aviso "Reserva modificada", que se marcó como leído |
| Cancelar en la app | El diálogo pide confirmar; la web la muestra Cancelada |
| Al revés | **RES-20261223-0003**, creada con la API de la web a las 13:30, aparece en la app; se modificó a las 13:00 y la web lo muestra |
| Cerrar la app y abrirla | La sesión sigue iniciada (RNF-05) |
| Menú, Eventos y El restaurante | Se abren desde los iconos de Reservar, sin fotos rotas |
| Crear cuenta | `Hermos2026/*/*/*/*` se rechaza por predecible; una frase larga se acepta |
| Eliminar esa cuenta | El diálogo pide confirmar y la app vuelve al ingreso |

Los toques los hizo un programa sobre la app instalada (Playwright conectado a su WebView), no una persona. Las 13 capturas de [capturas_app](capturas_app) son de este recorrido y reemplazan a las anteriores:

| Captura | Pantalla |
|---|---|
| [01](capturas_app/01-ingreso.png), [13](capturas_app/13-crear-cuenta.png) | Ingreso y creación de cuenta |
| [02](capturas_app/02-reservar.png), [03](capturas_app/03-horarios.png), [04](capturas_app/04-revisa-y-confirma.png), [05](capturas_app/05-confirmada.png) | Reserva en 3 pasos y confirmación |
| [06](capturas_app/06-mis-reservas.png), [07](capturas_app/07-avisos.png), [08](capturas_app/08-cancelar.png) | Mis reservas con el cambio hecho en la web, aviso y cancelación |
| [09](capturas_app/09-menu.png), [10](capturas_app/10-eventos.png), [11](capturas_app/11-el-restaurante.png) | Menú, Eventos y El restaurante |
| [12](capturas_app/12-perfil.png) | Perfil |

**En un teléfono real.** El mismo día se instaló ese APK por USB, con `adb reverse`, en un TECNO BG7 con Android 13 (WebView 159, pantalla de 720 × 1612). Con una cuenta nueva se repitió lo principal, también con Playwright sobre la app instalada: rechazo de `personal1`, reserva en 3 pasos (**RES-20261222-0004**), cambio hecho en la web, aviso leído, cancelación, una reserva creada con la API de la web y modificada en el teléfono (**RES-20261223-0004**), y sesión conservada al cerrar la app. Todo funcionó, y las cuatro pestañas caben en los 360 px de ancho sin desbordes.

**En Android 10 (RNF-21).** También el 19 de diciembre, en el emulador `sirm_android10` (API 29):
- **Por qué la app no abría:** la imagen trae el WebView 74 y la pantalla queda en blanco con `SyntaxError: Unexpected token .`. Angular 22 necesita la versión 109 o superior. Un teléfono con Android 10 lo actualiza desde Play Store; esta imagen no tiene cuenta para hacerlo.
- **Cómo se resolvió:** se instaló el WebView oficial 133, tomado de la imagen de Android 16 de Android Studio (`TrichromeLibrary.apk` y `WebViewGoogle.apk`). Admite Android 10 y tiene la misma firma de Google que el anterior, así que entra como una actualización normal. Si se borran los datos del emulador, hay que repetirlo.
- **Resultado:** con el mismo APK, el recorrido completo de la tabla de arriba, con una cuenta nueva, salió bien: ingreso, reserva en 3 pasos, CA-12 con la web, avisos, cancelación, menú, eventos, perfil, registro y eliminación de la cuenta. Se hizo con Playwright, como los anteriores.

## Observaciones
1. El campo "Personas" es un campo de número: al tocarlo se abre el teclado numérico del teléfono. Los botones − y + evitan tener que escribir.
2. Durante la prueba, el emulador actualizó solo "Android System WebView" y Android cerró la app. Al volver a abrirla, la sesión seguía iniciada, porque el token se guarda en el dispositivo.
3. La app no responde el recordatorio del correo: ese enlace abre la web, como dice la sección 11.2 del alcance.
