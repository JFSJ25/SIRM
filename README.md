# SIRM

Sistema de reserva de mesas para "Hermos Restobar" (caso ficticio, proyecto académico). Todo se ejecuta en local.
El alcance está en [alcance_v4.md](alcance_v4.md).

| Documento | Para qué |
|---|---|
| [docs/manual_usuario.md](docs/manual_usuario.md) | Cómo se usa: cliente (web y app), personal y administrador |
| [docs/guion_demo.md](docs/guion_demo.md) | Guion de la demo (CA-01 a CA-13), con su preparación |
| [docs/srs_29148.md](docs/srs_29148.md), [docs/fuentes_requisitos.md](docs/fuentes_requisitos.md) | Especificación de requisitos (ISO/IEC/IEEE 29148) y de dónde sale cada uno |
| [docs/historias_usuario.md](docs/historias_usuario.md) | Historias de usuario con criterios de aceptación |
| [docs/casos_uso.md](docs/casos_uso.md) | Casos de uso por rol y estados de una reserva |
| [docs/arquitectura.md](docs/arquitectura.md) | Componentes, capas de las APIs y recorrido de una reserva |
| [docs/diseno.md](docs/diseno.md) | Principios, clases, secuencias y criterios de usabilidad. Diagramas en `docs/uml/` |
| [docs/modelo_datos.md](docs/modelo_datos.md) | Diagrama entidad-relación, diccionario de datos, rutinas y triggers |
| [docs/wireframes.md](docs/wireframes.md) | Wireframes de la web y de la app, con su navegación |
| [docs/respaldo.md](docs/respaldo.md) | Respaldar y restaurar la base |
| [docs/pruebas.md](docs/pruebas.md) | Casos de prueba y sus resultados |
| [docs/trazabilidad_integral.md](docs/trazabilidad_integral.md) | De la necesidad a la prueba, por requisito |
| [docs/gestion_cambios.md](docs/gestion_cambios.md) | Cambios, decisiones y texto para el Plan |
| [docs/trazabilidad_iso9126.md](docs/trazabilidad_iso9126.md) | Requisitos de calidad y su evidencia |
| [docs/mediciones.md](docs/mediciones.md) | Rendimiento, memoria, índices, accesibilidad e instalación desde cero |
| [docs/revision_web.md](docs/revision_web.md), [docs/revision_app.md](docs/revision_app.md) | Revisión de la web y de la app |
| [docs/guion_pruebas_usuarios.md](docs/guion_pruebas_usuarios.md) | Prueba con personas (pendiente de realizar) |
| [docs/guion_sustentacion.md](docs/guion_sustentacion.md) | Guion de 10 minutos para la sustentación |
| [docs/documento_final_indice.md](docs/documento_final_indice.md) | Índice del documento técnico final |

| Parte | Estado |
|---|---|
| `backend/schemas`: base de datos con las reglas de negocio | Lista |
| `frontend/web`: Angular 22 | Lista: cliente, personal y administrador |
| `backend/api-web` | Lista: todos los roles, correos simulados y recordatorios |
| `backend/api-mobile` | Lista: solo el cliente (sección 11.2 del alcance) |
| `frontend/mobile`: Ionic + Angular + Capacitor (Android) | Lista: solo el cliente |

## Requisitos
Node.js 24 y PostgreSQL 14 o superior.

Para obtener el código: `git clone https://github.com/JFSJ25/SIRM.git`. Cada parte se instala por separado, desde su carpeta, como se indica abajo.

npm 11 no ejecuta los scripts de instalación de los paquetes y avisa con `npm warn install-scripts` (por ejemplo, de `bcrypt`). No hace falta aprobarlos: esos paquetes traen su versión ya compilada y todo funciona igual.

## Base de datos
En pgAdmin:
1. Crea una base vacía llamada `sirm`.
2. Abre el Query Tool de esa base y ejecuta `backend/schemas/schema.sql`.
3. Ejecuta `backend/schemas/datos_prueba.sql`. Las cuentas de prueba están al inicio del archivo.

`schema.sql` crea el usuario `sirm_app` sin contraseña si no existe. Asígnale una para que las APIs puedan conectarse. Si ya existía en ese servidor (por ejemplo, por otra base de pruebas), conserva su contraseña: es la misma para todas las bases.

Si tu base ya existía, aplica en orden las migraciones de `backend/schemas/migraciones` que le falten.

Respaldo y restauración: [docs/respaldo.md](docs/respaldo.md). En pgAdmin es clic derecho en la base → Backup (formato Custom); los archivos van en `respaldos/`, que Git ignora.

### Pruebas
1. En `backend/schemas`, copia `.env.example` como `.env` y completa los valores. Usa el usuario `postgres` y `sirm_pruebas` como base de pruebas.
2. Ejecuta `npm install` y `npm test`. Borran y recrean `sirm_pruebas`; nunca tocan `sirm`.

### Integración continua
En cada push, GitHub Actions (`.github/workflows/pruebas.yml`) crea un PostgreSQL temporal, aplica `schema.sql` y corre las pruebas de `backend/schemas`, `backend/api-web` y `backend/api-mobile`. El resultado se ve en la pestaña **Actions** del repositorio. No despliega nada.

## API web
1. Asigna una contraseña a `sirm_app` desde pgAdmin: `ALTER ROLE sirm_app PASSWORD '...';`
2. En `backend/api-web`, copia `.env.example` como `.env` y complétalo: puerto `3000`, usuario `sirm_app`, base `sirm` y en `JWT_SECRETO` un texto largo cualquiera.
3. Ejecuta `npm install` y `npm run dev` (http://localhost:3000).

### Pruebas
- `npm test`: prueba los endpoints sobre `sirm_pruebas`, que borra y recrea. Necesita también el `.env` de `backend/schemas`.
- `test/api-web.http`: todas las peticiones, para ejecutarlas a mano con la extensión REST Client de VS Code.

## API móvil
Es independiente de la API web: mismo estilo y misma base de datos, pero código propio y solo las funciones del cliente (registro, ingreso, perfil, disponibilidad, sus reservas y notificaciones). No envía correos ni tiene tareas programadas.

1. En `backend/api-mobile`, copia `.env.example` como `.env` y complétalo: puerto `3001`, usuario `sirm_app`, base `sirm` y en `JWT_SECRETO` un texto largo cualquiera (puede ser distinto al de la web).
2. Ejecuta `npm install` y `npm run dev` (http://localhost:3001).

Las dos APIs pueden correr a la vez: usan puertos distintos y la misma base.

### Pruebas
- `npm test`: prueba los endpoints sobre `sirm_pruebas`, que borra y recrea. Necesita también el `.env` de `backend/schemas` y el de `backend/api-web`, porque `coexistencia.test.js` levanta la API web en el puerto 3102 junto a la móvil en el 3101 para comprobar que dos clientes no se quedan con la misma mesa (CP-13) y que las dos APIs responden igual (CA-12).
- `test/api-mobile.http`: todas las peticiones, para ejecutarlas a mano con la extensión REST Client de VS Code.

## Frontend web
1. Deja corriendo la API web (`npm run dev` en `backend/api-web`).
2. En `frontend/web`: `npm ci` y luego `npm start` (http://localhost:4200).
3. Ingresa con una cuenta de prueba (contraseña `Sirm2026*`): `cliente01@sirm.test` para reservar, `personal1@sirm.test` para atender las reservas del día o `admin@sirm.test` para administrar el local. Si creas una cuenta nueva, su contraseña debe tener de 12 a 72 caracteres y no ser predecible: `Sirm2026*` solo sirve para las de prueba. La regla y su relación con ISO/IEC 27002 y NIST están en `docs/trazabilidad_iso9126.md`.

Pruebas: `npm test -- --watch=false`. No necesitan la API. Compilar: `npm run build`.

### Correos simulados y recordatorio
No se envía ningún correo. Cada minuto, la API web guarda los pendientes como archivos `.html` en `backend/api-web/correos-simulados`, y lo anuncia en su consola.

Para probar el recordatorio sin esperar 24 horas (CP-24):
1. Como personal, registra una reserva para un cliente con cuenta. Queda pendiente.
2. Como administrador, en "Horarios y reglas", sube "Anticipación del recordatorio por correo (horas)" hasta que cubra esa reserva. El máximo es 168 (7 días).
3. Espera un minuto y abre en el navegador el archivo del recordatorio.
4. Pulsa el enlace y luego "Confirmar asistencia". La web debe estar corriendo en el puerto 4200.

### Probar la inasistencia sin esperar (CP-19)
1. Como personal, registra una reserva para 8 personas en cualquier fecha y copia su código. Usa la mesa 18, que los datos de prueba no ocupan.
2. En pgAdmin, muévela a "hace 10 minutos". Hazlo antes de las 22:30, porque una reserva no puede pasar de la medianoche:
   ```sql
   UPDATE reservas
   SET fecha = fn_ahora_local()::date,
       hora_inicio = fn_ahora_local()::time - interval '10 minutes',
       hora_fin = fn_ahora_local()::time + interval '1 hour'
   WHERE codigo = 'RES-...';
   ```
3. En la web, "No asistió" se rechaza: la tolerancia es de 15 minutos.
4. Repite el `UPDATE` con `'16 minutes'`: ahora se acepta.

## App móvil (Android)
Ionic + Angular + Capacitor. Solo el cliente y solo habla con la API móvil. Requisitos: los de arriba y, para el APK o el emulador, Android Studio con su SDK (plataforma, build-tools y un system image de Android 10 o superior).

1. Deja corriendo la API móvil (`npm run dev` en `backend/api-mobile`, puerto 3001).
2. En `frontend/mobile`: `npm ci`.
3. En el navegador: `npm start` (http://localhost:8100). Usa `http://localhost:3001/api`.
4. Ingresa con una cuenta de cliente, por ejemplo `cliente01@sirm.test` y `Sirm2026*`. El personal y el administrador reciben un 403: la app es solo para clientes.

La dirección de la API está solo en `src/app/core/api.ts` y es `localhost`. Para que el teléfono por USB o el emulador lleguen al PC, ejecuta `adb reverse tcp:3001 tcp:3001` cada vez que los conectes. Sin ese comando, cambia la constante `servidor`: `10.0.2.2` para el emulador o la IP del PC para un teléfono en la misma red Wi-Fi. Los pasos están en [docs/revision_app.md](docs/revision_app.md#probar-en-un-teléfono-real).

### APK y emulador
Desde `frontend/mobile`:
```
npm run android                       # compila la web y la copia al proyecto de Android
cd android && gradlew assembleDebug    # genera app/build/outputs/apk/debug/app-debug.apk
```
El APK se instala con `adb install -r app-debug.apk` o copiándolo al teléfono (Android 10 o superior; `minSdkVersion` es 26). No se sube al repositorio.

Si la pantalla queda en blanco, el WebView del dispositivo es antiguo: la app necesita la versión 109 o superior. En un teléfono se actualiza desde Play Store. La imagen de Android 10 del emulador trae la 74; la solución está en [docs/revision_app.md](docs/revision_app.md).

Para el emulador: `emulator -avd <nombre>`, luego `adb reverse tcp:3001 tcp:3001` y `adb install -r ...`.

Gradle necesita `JAVA_HOME` apuntando a un JDK 17 o superior. Si no lo tienes configurado, sirve el JDK de Android Studio (`C:\Program Files\Android\openjdk\jdk-21.0.8`) o cualquier JDK 21 instalado.

Pruebas: `npm test -- --watch=false`. No necesitan la API ni el emulador.
