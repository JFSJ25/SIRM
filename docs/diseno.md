# Diseño (E-08)

Cómo se reparte el trabajo dentro de SIRM: principios, clases, secuencias y criterios de interfaz. La vista general de los componentes está en [arquitectura.md](arquitectura.md), y las tablas, en [modelo_datos.md](modelo_datos.md).

| ID | Diagrama | Qué muestra |
|---|---|---|
| [DC-01](#dc-01) | Modelo de dominio | Las entidades del negocio y sus relaciones |
| [DC-02](#dc-02) | Módulos del backend, en 4 partes | Las dos API por capas |
| [DC-03](#dc-03) | Clases de la web, en 3 partes | Páginas, componentes y servicios de cada rol |
| [DC-04](#dc-04) | Clases de la app | Páginas, componentes y servicios del cliente |
| [DS-01](#ds-01) a [DS-07](#ds-07) | Secuencias | Los escenarios más importantes, paso a paso |

Cada diagrama está en [uml/](uml/) en tres formatos: `.puml` (fuente de PlantUML), `.svg` y `.png` (para Word).

## Principios de diseño

| Principio | Qué significa aquí | Dónde se ve |
|---|---|---|
| **Separación por capas** | Cada capa hace una sola clase de trabajo y solo llama a la siguiente | `routes → controllers → services → repositories → database/connection.js` en las dos API |
| **Responsabilidad única** | Un archivo por recurso y un motivo para cambiarlo | `reservas.controller.js` valida el formato y responde; `reservas.repository.js` solo tiene SQL |
| **Reglas en una sola fuente** | Cada regla de negocio está escrita una vez, en la base | `fn_motivo_no_reservable` la usan la consulta, la creación y la modificación; ninguna API repite las reglas |
| **Defensa en profundidad** | Si una capa falla, la siguiente protege | Doble reserva: la rutina busca una mesa libre, `LOCK TABLE` ordena las solicitudes y la restricción `reservas_mesa_sin_solapamiento` rechaza lo que pase |
| **Mínimo privilegio** | Cada quien puede hacer solo lo necesario | `autorizar.js` en cada ruta; `api-mobile` solo acepta clientes; las API entran a la base como `sirm_app`, no como `postgres` |
| **Diseño para el cambio** | Lo que cambia con el negocio es un dato, no código | Tablas `configuracion`, `horarios_atencion` y `turnos_ingreso`, que se editan desde la web (DS-07) |
| **Bajo acoplamiento** | Una parte cambia sin tocar las otras | La web y la app no comparten código ni API. Solo comparten la base y sus rutinas |
| **Simplicidad** | Se elige la solución más simple que cumple | Sin ORM, sin capas extra y sin servicios externos: los correos son archivos |

**Un límite asumido:** la web y la app comprueban algunos datos antes de enviarlos, como el largo de la contraseña. Es para avisar rápido a la persona. La decisión final siempre es de la API y de la base.

<a id="dc-01"></a>
## DC-01 Modelo de dominio

![DC-01 Modelo de dominio](uml/dc01_dominio.svg)

- Una **reserva** ocupa una sola **mesa**. No hay unión de mesas (RN-10).
- La reserva puede no tener **usuario**: es la que registra el personal para alguien sin cuenta (RN-24).
- Toda reserva tiene al menos un registro de **auditoría**, el de su creación (RN-21).
- Un **bloqueo** sin mesa cierra todo el local durante ese tiempo.
- Las cuatro entidades de "Reglas del local" no se relacionan con las demás por llaves. Las rutinas las leen al calcular la disponibilidad.

Las operaciones no aparecen en las entidades porque están en las rutinas de la base. El diccionario completo está en [modelo_datos.md](modelo_datos.md).

<a id="dc-02"></a>
## DC-02 Módulos del backend

El backend no usa clases. Es JavaScript con módulos: cada archivo exporta funciones. Por eso los diagramas usan el estereotipo `«module»`, y cada caja es un archivo real con las funciones que exporta.

**DC-02a. `api-web`: cliente y correos**

![DC-02a Módulos de api-web para el cliente](uml/dc02a_api_web_cliente.svg)

**DC-02b. `api-web`: personal de sala**

![DC-02b Módulos de api-web para el personal](uml/dc02b_api_web_personal.svg)

**DC-02c. `api-web`: administrador**

![DC-02c Módulos de api-web para el administrador](uml/dc02c_api_web_admin.svg)

**DC-02d. `api-mobile`**

![DC-02d Módulos de api-mobile](uml/dc02d_api_mobile.svg)

Los `utils/` de las dos API hacen lo mismo. `api-web` añade `advertirReservas` en `errores.js` (RF-45) y `generarContrasenaTemporal` en `contrasenas.js` (RF-59).

<a id="dc-03"></a>
## DC-03 Clases de la web

La web sí usa clases de TypeScript. Cada página es un componente de Angular (`«component»`) y los servicios (`«service»`) son los únicos que llaman a la API. Los guards y el interceptor son funciones (`«function»`). Se muestran los servicios que usa cada clase, sus entradas y salidas, y sus métodos principales.

**DC-03a. Cliente**

![DC-03a Clases de la web para el cliente](uml/dc03a_web_cliente.svg)

**DC-03b. Personal de sala**

![DC-03b Clases de la web para el personal](uml/dc03b_web_personal.svg)

**DC-03c. Administrador**

![DC-03c Clases de la web para el administrador](uml/dc03c_web_admin.svg)

<a id="dc-04"></a>
## DC-04 Clases de la app

![DC-04 Clases de la app móvil](uml/dc04_app.svg)

La estructura es la misma de la web, con componentes de Ionic. `apiUrl` guarda la dirección de `api-mobile` en un solo archivo.

Las páginas informativas (RF-61) no aparecen en DC-03 ni en DC-04: son contenido fijo, sin servicios ni lógica.

## Clases y responsabilidades

**Backend** (en las dos API, salvo donde se indica)

| Archivo | Responsabilidad | Colabora con | Requisitos |
|---|---|---|---|
| `autenticar.js` | Comprueba el token y que la cuenta siga activa | `usuarios.repository.js` | RF-03, RF-04 |
| `autorizar.js` | Comprueba que el rol tenga permiso | Las rutas | RF-04 |
| `errores.js` | Convierte un error de la base en una respuesta HTTP con mensaje claro | Todos los controladores | RNF-06, RNF-15 |
| `contrasenas.js` | Revisa, cifra y compara contraseñas | `contrasenas-bloqueadas.js` | RF-01, RF-06, RF-59 |
| `auth.service.js` | Crea la cuenta, comprueba el ingreso y genera el token | `usuarios.repository.js`, `contrasenas.js` | RF-01 a RF-03 |
| `disponibilidad.service.js` | Agrupa las horas y dice si la otra zona tiene | `disponibilidad.repository.js` | RF-08, RF-11 |
| `reservas.controller.js` | Revisa el formato y responde | `reservas.service.js`, `disponibilidad.service.js` | RF-14 a RF-21 |
| `reservas.repository.js` | Llama a las rutinas de reserva | PostgreSQL | RF-14 a RF-21 |
| `personal.service.js` (`api-web`) | Arma las operaciones del personal | `personal.repository.js` | RF-31 a RF-41, RF-60 |
| `correos.service.js` (`api-web`) | Escribe los correos simulados y marca el resultado | `correos.repository.js`, `recordatorios.service.js` | RF-27 a RF-30, RF-59 |
| `correos.tarea.js` (`api-web`) | Ejecuta el envío cada minuto | `correos.service.js` | RF-29, RF-30 |
| `cuentas.service.js` (`api-web`) | Gestiona las cuentas y restablece contraseñas | `usuarios.repository.js`, `correos.service.js` | RF-51, RF-52, RF-59 |

**Web y app**

| Clase | Responsabilidad | Colabora con | Requisitos |
|---|---|---|---|
| `AuthService` | Guarda la sesión e ingresa, registra y edita el perfil | La API | RF-01 a RF-07 |
| `ReservationsService` | Todas las llamadas de las reservas del cliente | La API | RF-08 a RF-21, RF-29 |
| `ReservationSearchService` | Recuerda la búsqueda entre páginas | `HomePage`, `ReservationPage` | RF-08 |
| `ReservationPage` | Lleva los pasos de la reserva: buscar, confirmar y terminar | `AvailabilityForm`, `ReservationsService` | RF-14 a RF-17 |
| `AvailabilityForm` | Pide los datos, muestra las horas y sugiere la otra zona | `ReservationsService`, `TimeSlotList` | RF-08 a RF-13 |
| `MyReservationsPage` | Separa próximas e historial, y cancela | `ReservationsService` | RF-18, RF-21 |
| `EditReservationPage` | Cambia una reserva | `AvailabilityForm`, `ReservationsService` | RF-20 |
| `customerGuard`, `staffGuard`, `adminGuard` | Impiden abrir una página de otro rol | `AuthService` | RF-04 |
| `authInterceptor` | Envía el token y cierra la sesión ante un 401 | `AuthService` | RF-03, RNF-05 |
| `StaffService` (web) | Las llamadas del personal | La API | RF-31 a RF-41, RF-60 |
| `StaffReservationCard` (web) | Las acciones sobre una reserva, según su estado | `StaffService` | RF-33 a RF-37 |
| `AdminService` (web) | Las llamadas del administrador | La API | RF-42 a RF-59 |

**Base de datos** (la lista completa está en [modelo_datos.md](modelo_datos.md#rutinas))

| Rutina | Responsabilidad | Requisitos |
|---|---|---|
| `fn_motivo_no_reservable` | Dice por qué no se puede reservar en una fecha y hora | RF-09, RF-12, RF-13 |
| `fn_mesas_libres` | Busca las mesas libres, de menor a mayor | RF-09, RF-15 |
| `fn_crear_reserva_interna` | Parte común de crear una reserva | RF-14 a RF-16, RF-32 |
| `sp_modificar_reserva`, `sp_cancelar_reserva` | Cambian una reserva con las reglas del rol | RF-20, RF-21, RF-34 |
| `sp_actualizar_estado_reserva` | Controla los cambios de estado | RF-33, RF-35, RF-36 |
| `fn_auditar_reserva` | Guarda quién hizo qué | RF-57 |

## Diagramas de secuencia

<a id="ds-01"></a>
### DS-01 Reservar una mesa
Muestra el recorrido por todas las capas. La llamada a la base es una sola transacción: si algo falla, no se guarda nada.

![DS-01 Reservar una mesa](uml/ds01_reservar.svg)

<a id="ds-02"></a>
### DS-02 Correos simulados y recordatorio
La reserva no espera al correo. Un fallo al escribirlo no la afecta, y se reintenta.

![DS-02 Correos simulados y recordatorio](uml/ds02_correos.svg)

<a id="ds-03"></a>
### DS-03 Dos clientes piden la última mesa a la vez
Es el reto principal del proyecto. La base atiende las reservas de una en una, aunque lleguen por API distintas. Lo prueba CP-13.

![DS-03 Dos clientes piden la última mesa a la vez](uml/ds03_concurrencia.svg)

<a id="ds-04"></a>
### DS-04 Modificar o cancelar con el plazo de 2 horas
La misma rutina sirve al cliente y al personal. El rol se lee de la base, no de lo que diga la API.

![DS-04 Modificar o cancelar con el plazo de 2 horas](uml/ds04_modificar_cancelar.svg)

<a id="ds-05"></a>
### DS-05 El personal registra, confirma y marca la llegada o la inasistencia

![DS-05 El personal atiende una reserva](uml/ds05_personal.svg)

<a id="ds-06"></a>
### DS-06 La app rechaza a una cuenta del personal
El rechazo está en dos lugares: al ingresar y en cada ruta con sesión. Lo prueba CP-17.

![DS-06 La app rechaza a una cuenta del personal](uml/ds06_app_rechaza.svg)

<a id="ds-07"></a>
### DS-07 El administrador cambia una regla y cambia la disponibilidad
Las reglas se leen en cada consulta, así que el cambio se nota al instante en la web y en la app (CA-08).

![DS-07 El administrador cambia una regla](uml/ds07_parametro.svg)

## Criterios de usabilidad y experiencia de usuario

Las pantallas siguen las heurísticas de Nielsen. Esta tabla muestra las que más pesaron, con un ejemplo de cada una.

| Heurística | Cómo se aplica | Dónde verlo |
|---|---|---|
| Mostrar el estado del sistema | Mensajes de carga y resultado de cada acción | "Cargando tus reservas…"; la confirmación con código y mesa |
| Hablar como el usuario | Textos en español y en tono cercano, sin términos técnicos | "Mesa para ti…", "Elige tu ambiente", "Llegó" |
| Control y libertad | Se puede volver a la búsqueda y corregir un estado | "Elegir otra hora" en la app; "Corregir: llegó" en el panel |
| Consistencia | La misma paleta, letra y mesa dibujada en la web y en la app | `styles.css` y `variables.css` |
| Prevenir errores | No se ofrece lo que no se puede elegir | El botón + se detiene en 10; el calendario no deja elegir días pasados |
| Reconocer en lugar de recordar | La búsqueda se conserva al ingresar y entre páginas | `ReservationSearchService` |
| Rapidez | Los 7 días siguientes son botones en la app; el personal tiene las acciones en la misma tarjeta | `AvailabilityForm`, `StaffReservationCard` |
| Diseño simple | Las acciones poco frecuentes quedan bajo "Más" | Tarjeta de una reserva en el panel |
| Ayudar con los errores | El mensaje dice qué pasó y qué hacer | "Solo puedes modificar o cancelar hasta 2 horas antes. Contacta al restaurante." |
| Documentación | Preguntas frecuentes en la web y un manual | `/faq` y [manual_usuario.md](manual_usuario.md) |

**Pasos para reservar (RNF-11).** El máximo es 4 desde el ingreso. En la app son 3: buscar, elegir la hora y confirmar. En la web son 4, o 2 si la búsqueda empezó en el inicio.

**Accesibilidad (RNF-30).** Lighthouse da 100 en Accesibilidad en las 26 páginas de la web, en escritorio y en celular ([mediciones.md](mediciones.md)). Todos los campos tienen etiqueta, y las acciones son botones o enlaces que se pueden usar con el teclado.

**Tamaños de pantalla (RNF-14).** La web se revisó a 375, 820 y 1366 px. El panel del personal está pensado para una tablet.

**Lo que no se puede deshacer se confirma.** Cancelar una reserva o eliminar la cuenta pide confirmación en un diálogo propio de cada plataforma.

Falta la opinión de personas ajenas al equipo. El guion está en [guion_pruebas_usuarios.md](guion_pruebas_usuarios.md).

Las pantallas están en [wireframes.md](wireframes.md), y las capturas de la app, en [capturas_app](capturas_app).

## Por qué cada función está donde está

### Web o app, según el perfil

| Perfil | Contexto de uso | Plataforma | Motivo |
|---|---|---|---|
| Cliente | En cualquier lugar, pocas veces y con prisa | Web y app | Quien reserva seguido usa la app, con la sesión abierta 7 días. Quien viene por primera vez usa la web, sin instalar nada |
| Personal de sala | En el local, con muchas reservas a la vista | Web | Una lista con filtros y una cuadrícula de 18 mesas necesitan una pantalla de tablet o PC |
| Administrador | En una oficina, con formularios y reportes | Web | Configurar y comparar datos es incómodo en un teléfono |
| Recordatorio | Desde un correo | Web | El enlace abre en cualquier equipo, sin iniciar sesión |

El cliente tiene las mismas funciones de reserva en las dos plataformas (RNF-35). La app no tiene nada del personal ni del administrador (NA-24).

### Dos API en lugar de una

| | |
|---|---|
| **Ventaja: menos superficie expuesta** | `api-mobile` solo tiene 15 rutas, todas del cliente. No hay ninguna ruta de administración que proteger |
| **Ventaja: cada una con su seguridad** | El token de la app dura 7 días y el de la web, 8 horas. Solo `api-mobile` acepta llamadas de otro origen (CORS) |
| **Ventaja: cambios independientes** | Un cambio en el panel del personal no obliga a probar ni a reinstalar la app |
| **Costo asumido** | Hay código parecido en las dos: ingreso, perfil, reservas y utilidades. Un arreglo ahí se hace dos veces |
| **Cómo se reduce el costo** | Las reglas de negocio están en la base y no se duplican. Las pruebas CP-13 y CP-46 comprueban que las dos responden lo mismo (CA-12) |

La decisión está registrada como DEC-01 en [gestion_cambios.md](gestion_cambios.md).
