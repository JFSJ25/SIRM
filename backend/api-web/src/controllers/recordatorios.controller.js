import { cambiarEstadoService } from '../services/personal.service.js'
import { leerTokenRecordatorio } from '../services/recordatorios.service.js'
import { buscarReservaService, cancelarReservaService } from '../services/reservas.service.js'
import { responderError } from '../utils/errores.js'

// Responde al enlace del recordatorio, sin iniciar sesión: el token dice qué cliente y qué reserva (RF-29).
// El plazo para cancelar y los estados los validan las rutinas de la base.
export const responderRecordatorio = async (req, res) => {
  try {
    const { token, accion } = req.body ?? {}
    if (!['confirmar', 'cancelar'].includes(accion)) {
      return res.status(400).json({ mensaje: 'La acción debe ser confirmar o cancelar' })
    }
    // 400 y no 401: un 401 cerraría la sesión que el cliente tenga abierta en la web
    const datos = leerTokenRecordatorio(token)
    if (!datos) {
      return res.status(400).json({ mensaje: 'El enlace no es válido o ya venció' })
    }
    const { cliente, codigo } = datos

    const actual = await buscarReservaService(cliente, codigo)
    if (actual.estado === 'cancelada') {
      return res.status(409).json({ mensaje: 'Esta reserva ya está cancelada' })
    }
    if (accion === 'cancelar') {
      const reserva = await cancelarReservaService(cliente, codigo)
      return res.json({ mensaje: 'Tu reserva fue cancelada', reserva })
    }
    if (actual.estado === 'confirmada') {
      return res.json({ mensaje: 'Tu asistencia ya estaba confirmada', reserva: actual })
    }
    const reserva = await cambiarEstadoService(cliente, codigo, 'confirmada')
    res.json({ mensaje: 'Confirmaste tu asistencia', reserva })
  } catch (error) {
    responderError(res, error, 'Error al responder el recordatorio')
  }
}
