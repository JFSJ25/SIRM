import {
  crearBloqueoRepository, crearFechaCerradaRepository, eliminarBloqueoRepository,
  eliminarFechaCerradaRepository, obtenerBloqueosRepository, obtenerFechasCerradasRepository
} from '../repositories/bloqueos.repository.js'
import { obtenerReservasAfectadasRepository } from '../repositories/mesas.repository.js'

export const obtenerFechasCerradasService = () => obtenerFechasCerradasRepository()

export const crearFechaCerradaService = (fecha, motivo) => crearFechaCerradaRepository(fecha, motivo)

export const eliminarFechaCerradaService = (fecha) => eliminarFechaCerradaRepository(fecha)

export const obtenerBloqueosService = () => obtenerBloqueosRepository()

export const crearBloqueoService = (actorId, bloqueo) => crearBloqueoRepository(actorId, bloqueo)

export const eliminarBloqueoService = (id) => eliminarBloqueoRepository(id)

// Cerrar una fecha afecta lo mismo que bloquear todo el restaurante ese día
export const obtenerReservasDeFechaService = (fecha) =>
  obtenerReservasAfectadasRepository({ desde: fecha, hasta: fecha })

export const obtenerReservasDeBloqueoService = (bloqueo) => obtenerReservasAfectadasRepository(bloqueo)
