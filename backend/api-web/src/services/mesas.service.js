import {
  cambiarEstadoMesaRepository, crearMesaRepository, editarMesaRepository, eliminarMesaRepository,
  obtenerMesasRepository, obtenerReservasAfectadasRepository, obtenerZonasRepository
} from '../repositories/mesas.repository.js'

export const obtenerZonasService = () => obtenerZonasRepository()

export const obtenerMesasService = () => obtenerMesasRepository()

export const crearMesaService = ({ numero, capacidad, zona }) =>
  crearMesaRepository({ numero, capacidad, zonaId: zona.id })

export const editarMesaService = (id, { numero, capacidad, zona }) =>
  editarMesaRepository(id, { numero, capacidad, zonaId: zona.id })

export const cambiarEstadoMesaService = (id, activa) => cambiarEstadoMesaRepository(id, activa)

export const eliminarMesaService = (id) => eliminarMesaRepository(id)

export const obtenerReservasDeMesaService = (mesaId) => obtenerReservasAfectadasRepository({ mesaId })
