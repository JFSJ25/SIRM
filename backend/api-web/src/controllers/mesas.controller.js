import { buscarZonaService } from '../services/disponibilidad.service.js'
import {
  cambiarEstadoMesaService, crearMesaService, editarMesaService, eliminarMesaService,
  obtenerMesasService, obtenerReservasDeMesaService, obtenerZonasService
} from '../services/mesas.service.js'
import { advertirReservas, esErrorDeRelacion, responderError } from '../utils/errores.js'
import { esEntero } from '../utils/validaciones.js'

const MENSAJE_FORMATO = 'Indica el número de la mesa, la capacidad y la zona'

export const listarZonas = async (req, res) => {
  try {
    const zonas = await obtenerZonasService()
    res.json({ mensaje: 'Zonas obtenidas correctamente', total: zonas.length, zonas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las zonas')
  }
}

export const listarMesas = async (req, res) => {
  try {
    const mesas = await obtenerMesasService()
    res.json({ mensaje: 'Mesas obtenidas correctamente', total: mesas.length, mesas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las mesas')
  }
}

export const registrarMesa = async (req, res) => {
  try {
    const { numero, capacidad, zona: nombreZona } = req.body ?? {}
    const zona = await buscarZonaService(nombreZona)
    if (!esEntero(numero) || !esEntero(capacidad) || !zona) {
      return res.status(400).json({ mensaje: MENSAJE_FORMATO })
    }
    const mesa = await crearMesaService({ numero, capacidad, zona })
    res.status(201).json({ mensaje: 'Mesa creada correctamente', mesa })
  } catch (error) {
    responderError(res, error, 'Error al crear la mesa')
  }
}

export const editarMesa = async (req, res) => {
  try {
    const { numero, capacidad, zona: nombreZona } = req.body ?? {}
    const zona = await buscarZonaService(nombreZona)
    if (!esEntero(numero) || !esEntero(capacidad) || !zona) {
      return res.status(400).json({ mensaje: MENSAJE_FORMATO })
    }
    await editarMesaService(req.params.id, { numero, capacidad, zona })
    res.json({ mensaje: 'Mesa modificada correctamente' })
  } catch (error) {
    if (esErrorDeRelacion(error)) {
      return res.status(409).json({
        mensaje: 'No se puede cambiar la zona: hay reservas que la pidieron para esta mesa. Crea otra mesa y desactiva esta'
      })
    }
    responderError(res, error, 'Error al modificar la mesa')
  }
}

// Con reservas futuras primero advierte (RF-45); se repite con confirmar: true
export const cambiarEstadoMesa = async (req, res) => {
  try {
    const { activa, confirmar } = req.body ?? {}
    if (typeof activa !== 'boolean') {
      return res.status(400).json({ mensaje: 'Indica si la mesa queda activa' })
    }
    if (!activa && confirmar !== true) {
      const reservas = await obtenerReservasDeMesaService(req.params.id)
      if (reservas.length > 0) return advertirReservas(res, reservas)
    }
    const mesa = await cambiarEstadoMesaService(req.params.id, activa)
    if (!mesa) return res.status(404).json({ mensaje: 'Mesa no encontrada' })
    res.json({ mensaje: activa ? 'Mesa activada correctamente' : 'Mesa desactivada correctamente', mesa })
  } catch (error) {
    responderError(res, error, 'Error al cambiar el estado de la mesa')
  }
}

export const eliminarMesa = async (req, res) => {
  try {
    const eliminada = await eliminarMesaService(req.params.id)
    if (!eliminada) return res.status(404).json({ mensaje: 'Mesa no encontrada' })
    res.json({ mensaje: 'Mesa eliminada correctamente' })
  } catch (error) {
    if (esErrorDeRelacion(error)) {
      return res.status(409).json({ mensaje: 'La mesa tiene reservas o bloqueos: no se puede eliminar, solo desactivar' })
    }
    responderError(res, error, 'Error al eliminar la mesa')
  }
}
