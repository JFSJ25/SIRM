# Mediciones

Alcance 4.20, sección 9.1. La primera medición es la del cierre de F8 (14 de diciembre de 2026) y la segunda, la del 19 de diciembre. Equipo de desarrollo: Windows 11, Node.js 24, PostgreSQL 18, todo en local.

## CP-27: disponibilidad con 10 usuarios a la vez (RNF-16) y memoria (RNF-31)

**Meta:** el 95 % de las consultas de disponibilidad en 2 s o menos, con 10 usuarios a la vez y unas 100 reservas. Cada API usa un pool de máximo 10 conexiones (`max: 10` en `src/database/connection.js`) y menos de 200 MB de memoria.

**Pruebas automáticas** (se ejecutan con `npm test` y en la CI). Las dos hacen lo mismo:
- `api-web/test/rendimiento.test.js` y `api-mobile/test/rendimiento.test.js` cargan `datos_prueba.sql` sobre `sirm_pruebas`.
- 10 clientes ingresan y cada uno hace 20 consultas de disponibilidad seguidas, todos a la vez: 200 consultas.
- Al final se lee la memoria del proceso (`process.memoryUsage().rss`). Ese proceso incluye la API y también las pruebas, así que la API sola usa menos.

| API | Consultas | 95 % | Máximo | Memoria del proceso |
|---|---|---|---|---|
| `api-web` | 200 con 97 reservas | 28 ms | 255 ms | 85 MB |
| `api-mobile` | 200 con 97 reservas | 29 ms | 168 ms | 85 MB |

**Las dos APIs a la vez, como en la demo** (14 de diciembre de 2026):
- `api-web` y `api-mobile` corrían con `npm start` sobre `sirm`, cada una en su propio proceso (puertos 3000 y 3001), con 100 reservas.
- 10 clientes en cada API (`cliente01` a `cliente10`), 20 consultas por cliente, las 20 personas a la vez.
- La memoria se tomó del sistema (*working set* del proceso de cada API), en muestras continuas durante la carga.

| API | Consultas | 95 % | Máximo | Memoria al inicio | Memoria máxima |
|---|---|---|---|---|---|
| `api-web` | 200 | 75 ms | 167 ms | 59 MB | 64 MB |
| `api-mobile` | 200 | 64 ms | 87 ms | 53 MB | 61 MB |

Las 400 consultas respondieron 200, en 1,2 s en total.

**Resultado:** el 95 % queda muy por debajo de 2 s y cada API usa menos de un tercio de los 200 MB permitidos.

**Segunda medición, con las pruebas automáticas** (19 de diciembre de 2026, después de las migraciones 019 a 023):

| API | Consultas | 95 % | Máximo | Memoria del proceso |
|---|---|---|---|---|
| `api-web` | 200 con 97 reservas | 23 ms | 218 ms | 86 MB |
| `api-mobile` | 200 con 97 reservas | 21 ms | 226 ms | 86 MB |

La prueba de las dos APIs a la vez no se repitió.

## EXPLAIN de las búsquedas frecuentes (RNF-32)

Índices de `schema.sql`:
- `reservas_fecha_estado_idx (fecha, estado)`: lo usa el listado del personal (`fn_listar_reservas`, RF-31 y RF-39).
- `reservas_usuario_fecha_idx (usuario_id, fecha DESC)`: lo usa "Mis reservas" (`fn_reservas_usuario`, RF-18).

**Con los datos de prueba (100 reservas).** PostgreSQL lee la tabla completa (`Seq Scan on reservas`, 3 páginas). Con tan pocas filas es lo más rápido, así que no indica un problema. Plan de `v_reservas_detalle WHERE fecha = '2026-12-17' AND estado = 'confirmada'` sobre `sirm`:
```
Nested Loop (actual rows=1.00 loops=1)
  ->  Nested Loop
        ->  Seq Scan on reservas r
              Filter: ((fecha = '2026-12-17'::date) AND ((estado)::text = 'confirmada'::text))
              Rows Removed by Filter: 99
        ->  Index Scan using mesas_id_zona_id_key on mesas m
  ->  Index Scan using zonas_pkey on zonas z
```

**Con un historial de tres años.** Se agregaron 19 170 reservas completadas (2024 a 2026, 18 mesas) en una transacción que después se deshizo, y luego se ejecutó `ANALYZE`. Con 19 270 reservas, PostgreSQL elige los dos índices por sí solo:
```
-- fn_listar_reservas('2026-12-17', 'confirmada')                       Execution Time: 0.242 ms
->  Index Scan using reservas_fecha_estado_idx on reservas r (actual rows=1.00 loops=1)
      Index Cond: ((fecha = '2026-12-17'::date) AND ((estado)::text = 'confirmada'::text))

-- v_reservas_detalle WHERE usuario_id = 5 ORDER BY fecha DESC          Execution Time: 2.804 ms
->  Bitmap Heap Scan on reservas r (actual rows=2138.00 loops=1)
      Recheck Cond: (usuario_id = 5)
      ->  Bitmap Index Scan on reservas_usuario_fecha_idx (actual rows=2138.00 loops=1)
            Index Cond: (usuario_id = 5)
```

Lo comprueba también `esquema.test.js › RNF-32: las búsquedas por fecha y estado y por cliente usan sus índices`, que repite este historial en una transacción y revisa el plan de `fn_listar_reservas` y de `fn_reservas_usuario`.

## Lighthouse: Accesibilidad (RNF-30)

**Meta:** Accesibilidad ≥ 80 en las páginas principales de la web.

**Cómo se midió** (14 de diciembre de 2026):
- Lighthouse 13 en Chromium, con la web en `npm start` (4200) y `api-web` sobre `sirm` con los datos de prueba.
- Cada página se abrió con la sesión del rol que la usa (`cliente01`, `personal1`, `admin`), guardada antes de cargarla, igual que la web después de ingresar.
- Se midió dos veces: en escritorio y emulando un celular.

| Rol | Página | Escritorio | Celular |
|---|---|---|---|
| Visitante | `/` (inicio y búsqueda) | 100 | 100 |
| Visitante | `/ingresar` | 100 | 100 |
| Visitante | `/crear-cuenta` | 100 | 100 |
| Cliente | `/reservar` | 100 | 100 |
| Cliente | `/mis-reservas` | 100 | 100 |
| Cliente | `/mis-reservas/:codigo` (detalle) | 100 | 100 |
| Cliente | `/mis-reservas/:codigo/modificar` | 100 | 100 |
| Cliente | `/notificaciones` | 100 | 100 |
| Cliente | `/perfil` | 100 | 100 |
| Personal | `/personal` (reservas del día) | 100 | 100 |
| Personal | `/personal/nueva` | 100 | 100 |
| Personal | `/personal/mesas` (cuadrícula) | 100 | 100 |
| Administrador | `/admin` (resumen) | 100 | 100 |
| Administrador | `/admin/mesas` | 100 | 100 |
| Administrador | `/admin/configuracion` | 100 | 100 |
| Administrador | `/admin/cierres` | 100 | 100 |
| Administrador | `/admin/clientes` | 100 | 100 |
| Administrador | `/admin/personal` | 100 | 100 |
| Administrador | `/admin/reportes` | 100 | 100 |
| Administrador | `/admin/auditoria` | 100 | 100 |

**Resultado:** las 20 páginas obtienen 100 en las dos mediciones. No hubo que corregir nada.

**Segunda medición** (19 de diciembre de 2026): Lighthouse 13.9 en Chrome 159, con `api-web` sobre `sirm_pruebas`. Se repitieron las 20 páginas y se agregaron las 6 de contenido: `/menu`, `/eventos`, `/acerca`, `/contacto`, `/politicas` y `/faq`.

| Páginas | Escritorio | Celular |
|---|---|---|
| Las 6 de contenido | 100 | 100 |
| 19 de las 20 anteriores | 100 | 100 |
| `/personal` (reservas del día) | 96 | 96 |

Las 26 superan la meta de 80. En `/personal` falla el contraste del texto que cuenta las reservas ("3 reservas, 11 personas"): usa el gris `text-secondary` de Bootstrap (`#6c757d`) sobre el fondo de la página. Ese texto solo aparece si hay reservas en la lista. Se corrigió el mismo día con el gris del proyecto (`--color-muted`, clase `text-body-secondary`) y la página subió a **100** en escritorio y en celular.

**Observación:** Lighthouse incluye una auditoría experimental que no suma al puntaje, `label-content-name-mismatch`. En las páginas que tienen la búsqueda (inicio, reservar, modificar y nueva reserva del personal) marca los 7 botones de día: muestran "mar 15" y el lector de pantalla lee "martes 15 de diciembre". El nombre leído es más claro que el visible, así que se dejó así.

## Instalación desde cero (RNF-22)

**Cómo se hizo** (14 de diciembre de 2026): se clonó el repositorio en una carpeta vacía y se siguió el README en orden, sin usar nada de la carpeta de trabajo. Hubo dos excepciones:
- Los `.env` se copiaron de la instalación existente, porque guardan las claves de este equipo.
- La base se llamó `sirm_instalacion`, para no tocar `sirm`. Las dos APIs se levantaron con `DB_DATABASE=sirm_instalacion`.

| Paso del README | Resultado |
|---|---|
| Base: base vacía, `schema.sql` y `datos_prueba.sql` | Sin errores; 18 usuarios y 96 reservas (la cantidad depende del día en que se carga) |
| `backend/schemas`: `npm install` y `npm test` | 55 de 55 pruebas |
| `backend/api-web`: `npm install`, `npm run dev` y `npm test` | Responde en el 3000 e ingresa `admin@sirm.test`; 52 de 52 pruebas |
| `backend/api-mobile`: `npm install`, `npm run dev` y `npm test` | Responde en el 3001 e ingresa `cliente02@sirm.test`; 18 de 18 pruebas |
| `frontend/web`: `npm ci`, `npm test -- --watch=false`, `npm run build` y `npm start` | 50 de 50 pruebas; compila; abre en el 4200 |
| `frontend/mobile`: `npm ci`, `npm test -- --watch=false`, `npm run build` y `npm start` | 34 de 34 pruebas; compila; abre en el 8100 |
| Las dos aplicaciones juntas | Con una cuenta nueva se reservó en la web (RES-20261217-0006) y la reserva apareció en "Mis reservas" de la app |

El APK no se regeneró: ya se generó e instaló en F7 siguiendo el README (`revision_app.md`).

**Corregido en el README:**
1. No decía cómo obtener el código: se agregó el `git clone`.
2. npm 11 avisa `npm warn install-scripts` por `bcrypt` y otros paquetes. Se explica que no hace falta aprobarlos, porque traen su versión ya compilada; las pruebas lo confirman.
3. Si `sirm_app` ya existía en el servidor, el paso `ALTER ROLE` le cambiaría la contraseña a las otras bases. Ahora el README dice que se conserve la que ya tiene.
4. La línea de pruebas de la web había quedado al final de la sección de inasistencia. Se movió a "Frontend web", junto con `npm run build`.
