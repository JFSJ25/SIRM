import { buscarZonaService, consultarDisponibilidadService } from '../services/disponibilidad.service.js'
import { responderError } from '../utils/errores.js'
import { esEntero, esFecha } from '../utils/validaciones.js'

export const consultarDisponibilidad = async (req, res) => {
  try {
    const { fecha, personas, zona: nombreZona } = req.query
    if (!esFecha(fecha) || !esEntero(personas)) {
      return res.status(400).json({ mensaje: 'Indica la fecha (AAAA-MM-DD) y el número de personas' })
    }
    const zona = await buscarZonaService(nombreZona)
    if (zona === undefined) {
      return res.status(400).json({ mensaje: 'La zona no existe' })
    }
    const { horarios, otra_zona } = await consultarDisponibilidadService(fecha, personas, zona)
    res.json({
      mensaje: horarios.length > 0 ? 'Horarios disponibles' : 'No hay horarios disponibles',
      total: horarios.length,
      horarios,
      otra_zona
    })
  } catch (error) {
    responderError(res, error, 'Error al consultar la disponibilidad')
  }
}
