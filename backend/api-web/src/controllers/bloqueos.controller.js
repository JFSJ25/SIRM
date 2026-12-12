import {
  crearBloqueoService, crearFechaCerradaService, eliminarBloqueoService, eliminarFechaCerradaService,
  obtenerBloqueosService, obtenerFechasCerradasService, obtenerReservasDeBloqueoService, obtenerReservasDeFechaService
} from '../services/bloqueos.service.js'
import { advertirReservas, responderError } from '../utils/errores.js'
import { esEntero, esFecha, esHora, esTexto } from '../utils/validaciones.js'

// Cerrar una fecha o bloquear con reservas futuras primero advierte (RF-45);
// la petición se repite con confirmar: true

export const listarFechasCerradas = async (req, res) => {
  try {
    const fechas = await obtenerFechasCerradasService()
    res.json({ mensaje: 'Fechas cerradas obtenidas correctamente', total: fechas.length, fechas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las fechas cerradas')
  }
}

export const registrarFechaCerrada = async (req, res) => {
  try {
    const { fecha, motivo, confirmar } = req.body ?? {}
    if (!esFecha(fecha) || !esTexto(motivo)) {
      return res.status(400).json({ mensaje: 'Indica la fecha (AAAA-MM-DD) y el motivo' })
    }
    if (confirmar !== true) {
      const reservas = await obtenerReservasDeFechaService(fecha)
      if (reservas.length > 0) return advertirReservas(res, reservas)
    }
    await crearFechaCerradaService(fecha, motivo.trim())
    res.status(201).json({ mensaje: 'Fecha cerrada correctamente' })
  } catch (error) {
    responderError(res, error, 'Error al cerrar la fecha')
  }
}

export const eliminarFechaCerrada = async (req, res) => {
  try {
    if (!esFecha(req.params.fecha)) {
      return res.status(400).json({ mensaje: 'La fecha debe tener el formato AAAA-MM-DD' })
    }
    const eliminada = await eliminarFechaCerradaService(req.params.fecha)
    if (!eliminada) return res.status(404).json({ mensaje: 'Esa fecha no está cerrada' })
    res.json({ mensaje: 'La fecha vuelve a estar abierta' })
  } catch (error) {
    responderError(res, error, 'Error al abrir la fecha')
  }
}

export const listarBloqueos = async (req, res) => {
  try {
    const bloqueos = await obtenerBloqueosService()
    res.json({ mensaje: 'Bloqueos obtenidos correctamente', total: bloqueos.length, bloqueos })
  } catch (error) {
    responderError(res, error, 'Error al obtener los bloqueos')
  }
}

// Sin mesa_id bloquea todo el restaurante; sin horas, el día completo
export const registrarBloqueo = async (req, res) => {
  try {
    const {
      mesa_id: mesaId = null, fecha_inicio: desde, fecha_fin: hasta,
      hora_inicio: horaInicio = null, hora_fin: horaFin = null, motivo, confirmar
    } = req.body ?? {}
    if (mesaId !== null && !esEntero(mesaId)) {
      return res.status(400).json({ mensaje: 'La mesa no es válida' })
    }
    if (!esFecha(desde) || !esFecha(hasta) || hasta < desde) {
      return res.status(400).json({ mensaje: 'Indica las fechas del bloqueo: la final no puede ser antes de la inicial' })
    }
    const diaCompleto = horaInicio === null && horaFin === null
    if (!diaCompleto && (!esHora(horaInicio) || !esHora(horaFin) || horaFin <= horaInicio)) {
      return res.status(400).json({ mensaje: 'Indica las dos horas: la final debe ser después de la inicial' })
    }
    if (!esTexto(motivo)) {
      return res.status(400).json({ mensaje: 'Escribe el motivo del bloqueo' })
    }
    const datos = { mesaId, desde, hasta, horaInicio, horaFin, motivo: motivo.trim() }
    if (confirmar !== true) {
      const reservas = await obtenerReservasDeBloqueoService(datos)
      if (reservas.length > 0) return advertirReservas(res, reservas)
    }
    const bloqueo = await crearBloqueoService(req.usuario.id, datos)
    res.status(201).json({ mensaje: 'Bloqueo creado correctamente', bloqueo })
  } catch (error) {
    responderError(res, error, 'Error al crear el bloqueo')
  }
}

export const eliminarBloqueo = async (req, res) => {
  try {
    const eliminado = await eliminarBloqueoService(req.params.id)
    if (!eliminado) return res.status(404).json({ mensaje: 'Bloqueo no encontrado' })
    res.json({ mensaje: 'Bloqueo eliminado correctamente' })
  } catch (error) {
    responderError(res, error, 'Error al eliminar el bloqueo')
  }
}
