import { buscarZonaService } from '../services/disponibilidad.service.js'
import {
  buscarReservaService, cancelarReservaService, crearReservaService,
  modificarReservaService, obtenerReservasClienteService
} from '../services/reservas.service.js'
import { responderError } from '../utils/errores.js'
import { esEntero, esFecha, esHora } from '../utils/validaciones.js'

const MENSAJE_FORMATO = 'Indica la fecha (AAAA-MM-DD), la hora (HH:MM) y el número de personas'

export const listarMisReservas = async (req, res) => {
  try {
    const reservas = await obtenerReservasClienteService(req.usuario.id)
    res.json({ mensaje: 'Reservas obtenidas correctamente', total: reservas.length, reservas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las reservas')
  }
}

export const buscarReservaPorCodigo = async (req, res) => {
  try {
    const reserva = await buscarReservaService(req.usuario.id, req.params.codigo)
    res.json({ mensaje: 'Reserva obtenida correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al obtener la reserva')
  }
}

export const registrarReserva = async (req, res) => {
  try {
    const { fecha, hora, personas, zona: nombreZona, observaciones } = req.body ?? {}
    if (!esFecha(fecha) || !esHora(hora) || !esEntero(personas)) {
      return res.status(400).json({ mensaje: MENSAJE_FORMATO })
    }
    const zona = await buscarZonaService(nombreZona)
    if (zona === undefined) {
      return res.status(400).json({ mensaje: 'La zona no existe' })
    }
    const reserva = await crearReservaService(req.usuario.id, { fecha, hora, personas, zona, observaciones })
    res.status(201).json({ mensaje: 'Reserva creada correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al crear la reserva')
  }
}

// Recibe la reserva completa. Si no llega la zona, queda sin preferencia.
export const editarReserva = async (req, res) => {
  try {
    const { fecha, hora, personas, zona: nombreZona } = req.body ?? {}
    if (!esFecha(fecha) || !esHora(hora) || !esEntero(personas)) {
      return res.status(400).json({ mensaje: MENSAJE_FORMATO })
    }
    const zona = await buscarZonaService(nombreZona)
    if (zona === undefined) {
      return res.status(400).json({ mensaje: 'La zona no existe' })
    }
    const reserva = await modificarReservaService(req.usuario.id, req.params.codigo, { fecha, hora, personas, zona })
    res.json({ mensaje: 'Reserva modificada correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al modificar la reserva')
  }
}

export const cancelarReserva = async (req, res) => {
  try {
    const reserva = await cancelarReservaService(req.usuario.id, req.params.codigo)
    res.json({ mensaje: 'Reserva cancelada correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al cancelar la reserva')
  }
}
