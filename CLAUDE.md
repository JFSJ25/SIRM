# SIRM: Sistema de Reserva de Mesas (proyecto académico)

Caso ficticio "Hermos Restobar", un solo restaurante. No se despliega a producción: todo corre en local para la demo.
Idioma de código, comentarios, mensajes al usuario y commits: **español**. Excepción: en `frontend/` los nombres de archivos, clases y variables van en **inglés**, como el código recuperado; las URL, los textos y los comentarios, en español.

## Fuente de verdad
- `alcance_v4.md` (en la raíz, versión 4.22) es la única versión vigente del alcance. Léelo completo antes de planificar.
- No asumas funcionalidades de versiones anteriores. Lo que no está en la sección 6 del alcance está fuera de alcance (sección 8). Si algo no está claro, **pregunta, no improvises**.

## Simplicidad primero
Proyecto académico: no va a producción y el equipo debe poder explicar cada parte al profesor.
- Elegir siempre la solución más simple que cumpla el alcance. Sin scripts, capas ni mecanismos pensados para producción.
- La base es local: lo que se pueda hacer en pgAdmin no necesita herramientas propias.
- Antes de agregar una función auxiliar o una dependencia, comprobar que de verdad hace falta.

## Estructura
```
SIRM/
├── CLAUDE.md, alcance_v4.md, README.md
├── .github/workflows/pruebas.yml   CI: PostgreSQL temporal + schema.sql + pruebas de schemas, api-web y api-mobile
├── docs/             Casos de uso, arquitectura, modelo de datos, wireframes, revisiones (web y app), mediciones, respaldo,
│                     manual de usuario, guion de la demo, guion de pruebas con personas y trazabilidad ISO/IEC 9126
│   ├── srs_29148.md, fuentes_requisitos.md             especificación de requisitos (ISO/IEC/IEEE 29148) y de dónde sale cada uno
│   ├── historias_usuario.md, diseno.md, pruebas.md     historias, clases y secuencias, casos CP con su resultado
│   ├── gestion_cambios.md, trazabilidad_integral.md    cambios (CAM), decisiones (DEC) y matriz de la necesidad a la prueba
│   ├── guion_sustentacion.md, documento_final_indice.md  sustentación de 10 minutos e índice del documento final
│   └── uml/                                            diagramas PlantUML: cada uno en .puml, .svg y .png
├── frontend/
│   ├── web/          Angular + Bootstrap (recuperado). Cliente, personal y administrador
│   └── mobile/       Ionic + Angular + Capacitor (Android). Solo cliente
└── backend/
    ├── schemas/      Base de datos (compartida, no pertenece a ninguna API)
    │   ├── schema.sql          base COMPLETA y actual
    │   ├── migraciones/        001_descripcion.sql, 002_...
    │   ├── datos_prueba.sql
    │   ├── pruebas/            pruebas de reglas de negocio (node:test)
    │   └── package.json        solo para ejecutar las pruebas (pg, dotenv)
    ├── api-web/      Express, puerto 3000. Todos los roles + correos simulados
    └── api-mobile/   Express, puerto 3001. Solo cliente
```
- Cada aplicación tiene su propio `package.json`. **Web y móvil no comparten API ni código**; solo comparten la base de datos.
- `api-mobile` expone solo lo del cliente (sección 11.2): registro, ingreso, perfil, disponibilidad, sus reservas (crear, ver, modificar, cancelar) y notificaciones in-app. En el ingreso rechaza cuentas de personal y administrador (403) y **todas** sus rutas autenticadas llevan `autorizar('cliente')`, así un token de otro rol no sirve en ninguna. Token de 7 días. No envía correos ni tiene tareas programadas. Usa `cors` porque la app no tiene proxy como la web: Ionic y el WebView de Capacitor llaman desde otro origen.
- `api-web` expone todo (sección 11.1) y es la única que ejecuta la tarea programada de correos y recordatorios. **Los correos son simulados:** se escriben como `.html` en `backend/api-web/correos-simulados/` (ignorada por Git) y se marca la notificación como `enviada`. No se usa SMTP, `nodemailer`, Mailtrap ni Ethereal, y no hace falta configurar nada en `.env` para correos. La tarea está en `src/tareas/correos.tarea.js` (cada minuto) y solo arranca al ejecutar `app.js`, no en las pruebas.
- El enlace del recordatorio abre `/recordatorio` en la web. Su token lleva `codigo` y `cliente`, nunca `id`, para que no sirva como sesión.
- Las páginas de contenido del restaurante (carta, acerca, eventos, contacto, políticas y preguntas frecuentes) son estáticas: viven en `frontend/web/src/app/pages/public/` y en `frontend/mobile/src/app/pages/{menu,about,events}`, sin endpoint ni tabla. Lo que publican sobre horario, anticipación, tolerancia o máximo de personas tiene que coincidir con `horarios_atencion` y `configuracion`. Las fotos de los platos están en `public/fotos/` de cada app (WebP de 800 × 600, de bancos libres); el plato que lleva foto se marca con `photo` en `menu-data.ts`, y el autor y la licencia de cada foto van en `menu-photos.ts`, que la carta cita al final. Una foto nueva necesita las tres cosas. Las fotos de Eventos y Acerca (`lugar-*`, `evento-*`) tienen sus datos en `place-photos.ts`, y los créditos se muestran con `shared/photo-credits`.
- `frontend/web` es código recuperado: antes de reescribir algo, revisa si ya existe. Las pantallas del cliente ya usan `api-web` y Bootstrap (solo su CSS). El personal (`core/staff`, `pages/staff`, ruta `/personal`) y el administrador (`core/admin`, `pages/admin`, ruta `/admin`) comparten el marco `pages/panel`, con el menú según el rol; el administrador también atiende las reservas. La administración usa las rutas de la sección 11.1; desactivar, cerrar o bloquear con reservas futuras muestra `reservations-warning` y repite la petición con `confirmar: true` (RF-45); después, esas reservas siguen en el aviso de Reservas y del Resumen (`fn_reservas_por_reubicar`, RN-26), que se calcula al consultar, hasta resolverlas. En Clientes y Personal, "Restablecer contraseña" (RF-59) pone una temporal al azar (`generarContrasenaTemporal`), distinta cada vez: la API la envía por correo simulado y la devuelve para mostrarla con un botón de copiar (`pages/admin/password-notice`). Ese correo se escribe directo, sin pasar por `notificaciones`, para que la contraseña no quede legible en la base. Las pruebas escriben los correos en una carpeta temporal (`CARPETA_CORREOS`, que pone `apoyo.js`).
- **Diseño de la web:** colores, letra y clases comunes (`page-title`, `surface`, `segmented`, `figures`, `status-*`) en `src/styles.css`; usar las variables `--color-*`, no colores sueltos. Las bandas a todo el ancho llevan textura (`--bg-gold` papel, `--bg-wood` madera, `--bg-tablecloth` mantel; SVG en `public/texturas/`); formularios, tablas, lecturas largas y paneles van lisos. Amarillo para el cliente y lo destacado, verde oscuro para texto y botones. La mesa vista desde arriba es `shared/table-mark` (redonda: Terraza; rectangular: Interior). Una foto de plato con su precio es `.dish-photo` (`figure` con `img` y `figcaption`, el precio en `.tag`). Lo que no se puede deshacer se confirma con `shared/confirm-dialog`, no con `confirm()`.
- El inicio es el primer paso de la reserva. La búsqueda (personas, día y zona) la comparten el inicio y `/reservar` mediante `pages/reservations/reservation-search.service.ts` (en `sessionStorage`): se conserva al ingresar, al crear una cuenta, al recargar y al ir de una página a otra, y se borra al crear la reserva. Si el cliente ingresa con una búsqueda guardada, sigue en `/reservar`.
- `frontend/mobile` es la app Android (Angular 22 + Ionic 9 + Capacitor 9), solo cliente y solo contra `api-mobile`. Copia modelos y lógica del flujo de reserva de la web adaptados a componentes Ionic; **no los importa**. Cuatro pestañas (Reservar, Mis reservas, Avisos, Perfil) y una reserva en 3 pasos desde el ingreso (RNF-11).
  - La dirección de la API está solo en `src/app/core/api.ts`: `localhost:3001` en el navegador y, en el teléfono, la constante `servidor`. Nunca se escribe en otro archivo. Con el teléfono por USB y `adb reverse tcp:3001 tcp:3001` basta `localhost` (como está); sin cable se pone `10.0.2.2` para el emulador o la IP del PC en la Wi-Fi. Los pasos están en `docs/revision_app.md`.
  - El token (7 días) se guarda en `localStorage`; el interceptor lo envía y ante un 401 vuelve a `/ingresar`.
  - Colores y letra en `src/theme/variables.css`, los mismos de la web en variables de Ionic; las clases comunes, en `src/styles.css` (sin mayúsculas en botones, barra superior amarilla, pestaña activa con píldora amarilla). La mesa vista desde arriba (`shared/table-mark`) y el logo (`public/brand-mark.svg`) están copiados de la web. En Reservar, los próximos 7 días son botones y el calendario completo se abre desde "Otra fecha". Lo que no se puede deshacer se confirma con `shared/confirm.ts` (`AlertController`), nunca con `confirm()`.
  - Todo cambio en la parte web de la app se lleva al proyecto de Android con `npm run android` antes de generar el APK.

## Base de datos (PostgreSQL, base `sirm`, ya creada)
- **Las reglas de negocio viven en la base** (funciones y procedimientos, sección 10.3 del alcance). Las APIs no duplican reglas en JavaScript; así web y móvil dan el mismo resultado.
- Defensa final contra dobles reservas: restricción de exclusión `reservas_mesa_sin_solapamiento` (requiere `btree_gist`).
- `sp_editar_mesa` y `sp_eliminar_cuenta` son procedimientos (`CALL`); las demás `sp_` son funciones (`SELECT`) porque devuelven la reserva. Los triggers cuidan `actualizada_en`/`actualizado_en`, la capacidad de la mesa (RN-02) y que `auditoria` solo admita registros nuevos: `UPDATE` y `DELETE` fallan.
- Una reserva = una mesa. Máximo 10 personas. Nunca se unen mesas.
- Parámetros siempre desde `configuracion`, `horarios_atencion` y `turnos_ingreso`; nunca constantes en el código.
- Las rutinas lanzan `RAISE EXCEPTION` con mensaje en español apto para el usuario y el código de la regla en `DETAIL` (ej. `RN-11`).
- **Todo cambio en la base es una migración:**
  1. Crear `backend/schemas/migraciones/NNN_descripcion.sql` (correlativo de 3 dígitos; `IF NOT EXISTS` / `CREATE OR REPLACE` cuando se pueda).
  2. Aplicarla en pgAdmin (o con `psql`).
  3. Actualizar `backend/schemas/schema.sql` para que en una base vacía produzca exactamente la base actual (extensiones, tablas, índices, restricciones, vistas, funciones, configuración base, permisos para `sirm_app`).
  4. Actualizar `docs/modelo_datos.md` si cambian tablas, columnas, rutinas o triggers.
  5. Migración y `schema.sql` en el mismo commit. Nunca se cambia la base sin migración, y ninguna API tiene migraciones propias.

## Contraseñas (ISO/IEC 27002:2022, 5.17; NIST SP 800-63B-4)
- Todo pasa por `src/utils/contrasenas.js` de cada API (`revisarContrasena`, `cifrarContrasena`, `compararContrasena`); no llamar a `bcrypt` en otro archivo. De 12 caracteres (decisión del equipo; NIST pide 15) a 72 bytes UTF-8, al crear y al ingresar, sin truncar ni pre-hash. No se exige mezclar mayúsculas, números o símbolos: NIST lo prohíbe. Los campos no llevan `maxlength`, porque recorta en silencio lo que se pega.
- `contrasenas-bloqueadas.js` (igual en las dos APIs: un cambio va en ambas) quita las partes predecibles (restaurante, sistema, datos de la persona, años, secuencias, repeticiones) y lo que queda debe seguir teniendo 12 caracteres. Rige al crear o cambiar, no al ingresar, así que las cuentas de prueba siguen con `Sirm2026*`.
- El límite de intentos (RNF-41) está en la base: `fn_registrar_ingreso` y los parámetros `ingreso_*`. Las dos APIs responden 429 durante la pausa. Para quitarla a mano: `UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE correo = '...'`.

## Estilo del backend (obligatorio en `api-web` y `api-mobile`)
JavaScript con módulos ES (`"type": "module"`), sin TypeScript, sin ORM. Dependencias: `express` 5, `pg`, `dotenv`; agregar solo cuando haga falta `bcrypt`, `jsonwebtoken`, `cors`, y en `api-web` `node-cron`.

Capas: `src/routes/` → `src/controllers/` → `src/services/` → `src/repositories/` → `src/database/connection.js`. Un archivo por recurso (`reservas.routes.js`, `reservas.controller.js`, `reservas.service.js`, `reservas.repository.js`). Además: `src/middlewares/` (`autenticar.js`, `autorizar.js`) y `src/utils/errores.js`.

Nombres en español. `export const` con funciones flecha `async`:
- controladores: verbo de acción (`listarReservas`, `buscarReservaPorCodigo`, `registrarReserva`, `editarReserva`)
- servicios: sufijo `Service` (`obtenerReservasService`, `crearReservaService`)
- repositorios: sufijo `Repository` (`crearReservaRepository`)

```js
// src/database/connection.js
import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config()
const { Pool } = pg
export const pool = new Pool({
  user: process.env.DB_USER, host: process.env.DB_HOST, database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD, port: Number(process.env.DB_PORT)
})
export const verificarConexion = async () => { /* SELECT NOW() y log */ }

// src/app.js
app.use(express.json())
app.get('/', (req, res) => res.json({ mensaje: 'API web SIRM funcionando' }))
app.use('/api/reservas', reservasRoutes)

// controlador
export const registrarReserva = async (req, res) => {
  try {
    const { fecha, hora, personas, zona, observaciones } = req.body
    if (!fecha || !hora || !personas) {
      return res.status(400).json({ mensaje: 'Fecha, hora y personas son obligatorias' })
    }
    const reserva = await crearReservaService(req.usuario.id, { fecha, hora, personas, zona, observaciones })
    res.status(201).json({ mensaje: 'Reserva creada correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al crear la reserva')
  }
}

// repositorio: solo SQL parametrizado; las operaciones de reserva llaman a rutinas
export const crearReservaRepository = async (usuarioId, datos) => {
  const resultado = await pool.query(
    'SELECT sp_crear_reserva_cliente($1, $2, $3, $4, $5, $6) AS reserva',
    [usuarioId, datos.fecha, datos.hora, datos.personas, datos.zona, datos.observaciones]
  )
  return resultado.rows[0].reserva
}
```

Respuestas: éxito `{ mensaje, recurso }`; listados `{ mensaje, total, reservas }`; 404 `{ mensaje: 'Reserva no encontrada' }`.

Reglas que mejoran el estilo base:
- Nunca `MAX(id) + 1`: las tablas usan IDENTITY.
- Nunca devolver `error.message` en un 500. `responderError` traduce: `P0001` (regla de negocio) → 400/409 con el mensaje de la rutina; `23P01` (solapamiento) → 409; `23505` (único) → 409; `23503` o `23001` (llave foránea; PostgreSQL 18 usa el segundo) → 409; `23514` (`CHECK`) → 400; otro → 500 genérico y el detalle solo a consola.
- Cada endpoint verifica rol (`autorizar('personal', 'administrador')`) y propiedad del recurso.
- Rutas en español según la sección 11 del alcance.
- Scripts: `dev` (`node --watch src/app.js`), `start`, `test` (`node --test`).
- `.env.example` sin valores en cada API. **Nunca** leas, muestres ni subas archivos `.env`.

## Calidad (ISO/IEC 9126)
- La sección 9 del alcance define un requisito y una verificación por subcaracterística. `docs/trazabilidad_iso9126.md` registra la evidencia de cada uno.
- Al cerrar cada bloque, actualiza la matriz con lo que el bloque implementó o probó. Nunca marques **Cumple** sin evidencia concreta (prueba, archivo, captura o registro); si falta, es **Parcial** o **Pendiente**.
- Lo que depende de personas (pruebas con usuarios, encuesta) lo deja preparado y en **Pendiente**; no inventes resultados.
- Cumplir la norma no justifica agregar complejidad: elige la verificación más simple que indica la sección 9.

## Forma de trabajo
1. Se trabaja por **bloques** (varias fases juntas). Presenta un plan breve **solo al inicio del bloque**; una vez aprobado, ejecútalo completo sin pedir confirmación entre tareas.
2. Detente a preguntar únicamente si algo cambia el alcance, contradice este archivo o no tiene una opción razonable. Las dudas menores decídelas tú y anótalas en el resumen final.
3. Haz commit al terminar cada tarea (mensaje en español) sin preguntar. Al cerrar el bloque: corre todas las pruebas y resume en pocas líneas qué quedó, qué decidiste y qué falta.
4. No crees endpoints, tablas ni pantallas fuera del alcance.
5. Si una decisión del alcance debe cambiar, avisa para actualizar `alcance_v4.md` (sección 18).
6. Al terminar cada bloque, agrega aquí abajo los comandos nuevos.

## Comandos
Requisitos: Node.js 24, PostgreSQL 14 o superior. Completar a medida que existan los demás.

**Base de datos** (carpeta `backend/schemas`), con pgAdmin:
- Aplicar una migración: abrir `migraciones/NNN_descripcion.sql` en el Query Tool de la base `sirm` y ejecutar.
- Crear la base desde cero: crear una base vacía, ejecutar `schema.sql` y luego `datos_prueba.sql`.
- Respaldo: clic derecho en la base, Backup (formato Custom) a `respaldos/` (ignorada por Git); restaurar en una base vacía con Restore. Equivalente: `pg_dump -U postgres -d sirm -Fc -f respaldos/sirm.dump` y `pg_restore -U postgres -d <base vacía> respaldos/sirm.dump`. Procedimiento y prueba en `docs/respaldo.md`.

**Pruebas de la base** (desde `backend/schemas`): `npm install` y `npm test`. Borran y recrean la base `sirm_pruebas`, nunca `sirm`. El `.env` de esa carpeta se usa solo para las pruebas. Ojo: las pruebas que usan `datos_prueba.sql` con el reloj real dependen del día (los lunes no se crean reservas); no supongas que un cliente concreto tiene reservas próximas.

**Integración continua:** `.github/workflows/pruebas.yml` corre en cada push. Crea un PostgreSQL 18 temporal, aplica `schema.sql`, escribe `.env` de usar y tirar y ejecuta `npm test` en `schemas`, `api-web` y `api-mobile`. No hay despliegue. Si agregas una variable al `.env` de una API, agrégala también al workflow.

**Mediciones (F8, `docs/mediciones.md`):** CP-27 y la memoria están en `test/rendimiento.test.js` de cada API (dentro de `npm test`); `EXPLAIN` de los índices, en `esquema.test.js › RNF-32`. Lighthouse y el recorrido en Firefox se hicieron una vez, con Playwright fuera del repositorio.

**API web** (desde `backend/api-web`): `npm install`, `npm run dev` (puerto 3000) y `npm test`. Las pruebas recrean `sirm_pruebas` con el `.env` de `backend/schemas` y levantan la API en el puerto 3100 con el suyo (`sirm_app`); los archivos se ejecutan de uno en uno porque comparten esa base. Si una prueba necesita algo de `src/`, se carga con `await import()` después de `apoyo.js`; con `import ... from` se conectaría a `sirm` (`apoyo.js` lo detecta y se detiene). Peticiones manuales: `test/api-web.http` (REST Client).

**API móvil** (desde `backend/api-mobile`): `npm install`, `npm run dev` (puerto 3001) y `npm test`. Las pruebas recrean `sirm_pruebas` y levantan la API móvil en el puerto 3101; `coexistencia.test.js` arranca además `api-web` como proceso aparte en el 3102 (CP-13 y CA-12), así que también hace falta el `.env` de `api-web`. Peticiones manuales: `test/api-mobile.http` (REST Client).

**Frontend web** (desde `frontend/web`): `npm ci`, `npm start` (puerto 4200; `proxy.conf.json` envía `/api` al 3000, así que `api-web` debe estar corriendo), `npm run build`, `npm test -- --watch=false`. En Firefox, `npm start` puede mostrar en la consola errores de `/@ng/component` (HMR del servidor de desarrollo); con `npx ng serve --no-hmr` no aparecen.

**Demo:** `docs/guion_demo.md` (CA-01 a CA-13, con la preparación y el ensayo). Manual de usuario: `docs/manual_usuario.md`.

**App móvil** (desde `frontend/mobile`): `npm ci`, `npm start` (puerto 8100, contra `api-mobile` en el 3001), `npm run build`, `npm test -- --watch=false`.
- Llevar la web compilada al proyecto de Android: `npm run android` (`ng build` + `npx cap sync android`).
- APK de depuración: `cd android && gradlew assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk` (no se sube al repositorio). Gradle necesita `JAVA_HOME` apuntando a un JDK 17 o superior (aquí, JDK 21).
- Teléfono real: con la depuración por USB activada, `adb reverse tcp:3001 tcp:3001` (una vez por conexión) y `adb install -r <apk>`; así el teléfono llega a `api-mobile` en cualquier red.
- Emulador: `emulator -avd <nombre>` y luego `adb install -r <apk>`. Hace falta un system image con WebView moderno (Angular 22 pide Chrome 109 o superior); la imagen de Android 10 del emulador trae uno anterior y la app queda en blanco (en `docs/revision_app.md` está cómo se actualizó).
