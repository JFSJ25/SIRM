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
En pgAdmin:
1. Crea una base vacía llamada `sirm`.
2. Abre el Query Tool de esa base y ejecuta `backend/schemas/schema.sql`.
3. Ejecuta `backend/schemas/datos_prueba.sql`. Las cuentas de prueba están al inicio del archivo.

`schema.sql` crea el usuario `sirm_app` sin contraseña si no existe. Asígnale una para que las APIs puedan conectarse.

### Pruebas
1. En `backend/schemas`, copia `.env.example` como `.env` y completa los valores. Usa el usuario `postgres` y `sirm_pruebas` como base de pruebas.
2. Ejecuta `npm install` y `npm test`. Borran y recrean `sirm_pruebas`; nunca tocan `sirm`.

## Frontend web
En `frontend/web`: `npm ci` y luego `npm start` (http://localhost:4200).
