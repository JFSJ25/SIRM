import express from 'express'
import { verificarConexion } from './database/connection.js'

const app = express()
const puerto = process.env.PORT || 3000

app.use(express.json())

app.get('/', (req, res) => res.json({ mensaje: 'API web SIRM funcionando' }))

// Ninguna ruta coincidió
app.use((req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' }))

// Errores antes de llegar a un controlador, como un JSON mal escrito.
// Express reconoce el manejador de errores por sus cuatro parámetros.
app.use((error, req, res, next) => {
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ mensaje: 'La solicitud no tiene un formato válido' })
  }
  console.error(error)
  res.status(500).json({ mensaje: 'Error interno del servidor' })
})

app.listen(puerto, () => {
  console.log(`API web escuchando en http://localhost:${puerto}`)
  verificarConexion()
})
