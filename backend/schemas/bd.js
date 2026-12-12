// Ejecuta psql o pg_dump con la conexión de .env, sin mostrar la contraseña.
// Uso: node bd.js psql -f migraciones/001_x.sql
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.join(import.meta.dirname, '.env'), quiet: true })

const [programa, ...argumentos] = process.argv.slice(2)
if (!['psql', 'pg_dump'].includes(programa)) {
  console.error('Uso: node bd.js <psql|pg_dump> [opciones]')
  process.exit(1)
}
if (!process.env.DB_PASSWORD) {
  console.error('Falta DB_PASSWORD en backend/schemas/.env')
  process.exit(1)
}

// En Windows psql no suele estar en el PATH; PG_BIN permite indicar otra carpeta
const carpeta = process.env.PG_BIN ?? 'C:/Program Files/PostgreSQL/18/bin'
const ejecutable = existsSync(carpeta) ? path.join(carpeta, programa) : programa

const { status, error } = spawnSync(ejecutable, argumentos, {
  stdio: 'inherit',
  env: {
    ...process.env,
    PGUSER: process.env.DB_USER,
    PGHOST: process.env.DB_HOST,
    PGPORT: process.env.DB_PORT,
    PGDATABASE: process.env.DB_DATABASE,
    PGPASSWORD: process.env.DB_PASSWORD,
    PGCLIENTENCODING: 'UTF8'
  }
})
if (error) console.error(error.message)
process.exit(status ?? 1)
