import express from 'express'
import { verificarConexion } from './database/connection.js'
import adminRoutes from './routes/admin.routes.js'
import authRoutes from './routes/auth.routes.js'
import disponibilidadRoutes from './routes/disponibilidad.routes.js'
import notificacionesRoutes from './routes/notificaciones.routes.js'
import perfilRoutes from './routes/perfil.routes.js'
import personalRoutes from './routes/personal.routes.js'
import recordatoriosRoutes from './routes/recordatorios.routes.js'
import reservasRoutes from './routes/reservas.routes.js'
import { iniciarTareaCorreos } from './tareas/correos.tarea.js'

const app = express()
const puerto = process.env.PORT || 3000

app.use(express.json())

app.get('/', (req, res) => res.json({ mensaje: 'API web SIRM funcionando' }))
app.use('/api/auth', authRoutes)
app.use('/api/perfil', perfilRoutes)
app.use('/api/disponibilidad', disponibilidadRoutes)
app.use('/api/reservas', reservasRoutes)
app.use('/api/notificaciones', notificacionesRoutes)
app.use('/api/recordatorios', recordatoriosRoutes)
app.use('/api/personal', personalRoutes)
app.use('/api/admin', adminRoutes)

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

app.listen(puerto, (error) => {
  if (error) throw error // por ejemplo, el puerto ya está en uso
  console.log(`API web escuchando en http://localhost:${puerto}`)
  verificarConexion()
  // Solo al ejecutar app.js; las pruebas lo importan y llaman al servicio por su cuenta
  if (import.meta.main) iniciarTareaCorreos()
})
