import {
  buscarReservaRepository, cancelarReservaRepository, crearReservaRepository,
  modificarReservaRepository, obtenerReservasClienteRepository
} from '../repositories/reservas.repository.js'

export const obtenerReservasClienteService = (usuarioId) => obtenerReservasClienteRepository(usuarioId)

export const buscarReservaService = (usuarioId, codigo) => buscarReservaRepository(usuarioId, codigo)

// zona es null cuando el cliente no tiene preferencia
export const crearReservaService = (usuarioId, { fecha, hora, personas, zona, observaciones }) =>
  crearReservaRepository(usuarioId, { fecha, hora, personas, zonaId: zona?.id ?? null, observaciones })

export const modificarReservaService = (usuarioId, codigo, { fecha, hora, personas, zona }) =>
  modificarReservaRepository(usuarioId, codigo, { fecha, hora, personas, zonaId: zona?.id ?? null })

export const cancelarReservaService = (usuarioId, codigo) => cancelarReservaRepository(usuarioId, codigo)
