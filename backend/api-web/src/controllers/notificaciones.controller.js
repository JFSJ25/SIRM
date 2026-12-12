import { marcarLeidaService, obtenerNotificacionesService } from '../services/notificaciones.service.js'
import { responderError } from '../utils/errores.js'
import { esEntero } from '../utils/validaciones.js'

export const listarNotificaciones = async (req, res) => {
  try {
    const notificaciones = await obtenerNotificacionesService(req.usuario.id)
    res.json({ mensaje: 'Notificaciones obtenidas correctamente', total: notificaciones.length, notificaciones })
  } catch (error) {
    responderError(res, error, 'Error al obtener las notificaciones')
  }
}

export const marcarNotificacionLeida = async (req, res) => {
  try {
    if (!esEntero(req.params.id)) {
      return res.status(400).json({ mensaje: 'El identificador de la notificación no es válido' })
    }
    const notificacion = await marcarLeidaService(req.usuario.id, req.params.id)
    if (!notificacion) {
      return res.status(404).json({ mensaje: 'Notificación no encontrada' })
    }
    res.json({ mensaje: 'Notificación marcada como leída', notificacion })
  } catch (error) {
    responderError(res, error, 'Error al marcar la notificación')
  }
}
