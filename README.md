# SIRM

Sistema de reserva de mesas para "Hermos Restobar" (caso ficticio, proyecto académico). Todo se ejecuta en local.
El alcance está en [alcance_v4.md](alcance_v4.md).

| Parte | Estado |
|---|---|
| `backend/schemas`: base de datos con las reglas de negocio | Lista |
| `frontend/web`: Angular 22 | Compila; falta conectarlo a la API |
| `backend/api-web` | Solo configuración |
| `backend/api-mobile`, `frontend/mobile` | Pendientes |

## Requisitos
Node.js 24 y PostgreSQL 14 o superior.

## Base de datos
1. En `backend/schemas`, ejecuta `npm install`.
2. Copia `.env.example` como `.env` y completa los valores. Usa el usuario `postgres`, la base `sirm` y, para las pruebas, `sirm_pruebas`.
3. Crea la base y carga el esquema y los datos de prueba:

   ```
   node bd.js psql -d postgres -c "CREATE DATABASE sirm"
   node bd.js psql -v ON_ERROR_STOP=1 -f schema.sql
   node bd.js psql -v ON_ERROR_STOP=1 -f datos_prueba.sql
   ```

   `schema.sql` crea el usuario `sirm_app` sin contraseña si no existe. Asígnale una para que las APIs puedan conectarse.
4. Ejecuta las pruebas con `npm test`. Borran y recrean `sirm_pruebas`; nunca tocan `sirm`.

Las cuentas de prueba están al inicio de `datos_prueba.sql`.

## Frontend web
En `frontend/web`: `npm ci` y luego `npm start` (http://localhost:4200).
