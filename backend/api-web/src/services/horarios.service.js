import {
  crearTurnoRepository, editarHorariosRepository, editarTurnoRepository, eliminarTurnoRepository,
  obtenerHorariosAtencionRepository, obtenerTurnosRepository
} from '../repositories/horarios.repository.js'

export const obtenerHorariosService = () => obtenerHorariosAtencionRepository()

export const editarHorariosService = async (dias) => {
  await editarHorariosRepository(dias)
  return obtenerHorariosAtencionRepository()
}

export const obtenerTurnosService = () => obtenerTurnosRepository()

export const crearTurnoService = (turno) => crearTurnoRepository(turno)

export const editarTurnoService = (id, turno) => editarTurnoRepository(id, turno)

export const eliminarTurnoService = (id) => eliminarTurnoRepository(id)
