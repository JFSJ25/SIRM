import { marcarLeidaRepository, obtenerNotificacionesRepository } from '../repositories/notificaciones.repository.js'

export const obtenerNotificacionesService = (usuarioId) => obtenerNotificacionesRepository(usuarioId)

export const marcarLeidaService = (usuarioId, id) => marcarLeidaRepository(usuarioId, id)
