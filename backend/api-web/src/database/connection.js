import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

const { Pool } = pg

export const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT)
})

export const verificarConexion = async () => {
  try {
    await pool.query('SELECT NOW()')
    console.log('Conexión a PostgreSQL correcta')
  } catch (error) {
    console.error('No se pudo conectar a PostgreSQL:', error.message)
  }
}
