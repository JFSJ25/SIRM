import cors from 'cors'
import express from 'express'
import { verificarConexion } from './database/connection.js'
import authRoutes from './routes/auth.routes.js'
import disponibilidadRoutes from './routes/disponibilidad.routes.js'
import notificacionesRoutes from './routes/notificaciones.routes.js'
import perfilRoutes from './routes/perfil.routes.js'
import reservasRoutes from './routes/reservas.routes.js'

const app = express()
const puerto = process.env.PORT || 3001

// La app no tiene proxy como la web: en desarrollo corre en http://localhost:8100 y en
// Android el WebView de Capacitor usa el origen http://localhost. Sin esta cabecera el
// navegador descarta la respuesta por venir de otro origen.
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => res.json({ mensaje: 'API móvil SIRM funcionando' }))
// Solo las rutas del cliente (sección 11.2 del alcance): sin personal, administración ni correos
app.use('/api/auth', authRoutes)
app.use('/api/perfil', perfilRoutes)
app.use('/api/disponibilidad', disponibilidadRoutes)
app.use('/api/reservas', reservasRoutes)
app.use('/api/notificaciones', notificacionesRoutes)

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
  console.log(`API móvil escuchando en http://localhost:${puerto}`)
  verificarConexion()
})
