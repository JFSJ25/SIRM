import {
  crearTurnoService, editarHorariosService, editarTurnoService, eliminarTurnoService,
  obtenerHorariosService, obtenerTurnosService
} from '../services/horarios.service.js'
import { responderError } from '../utils/errores.js'
import { esEntero, esHora, esTexto } from '../utils/validaciones.js'

// Un día está bien si está cerrado (sin horas) o si cierra después de abrir
const esDiaValido = (dia) =>
  esEntero(dia?.dia_semana) &&
  ((dia.apertura === null && dia.cierre === null) ||
    (esHora(dia.apertura) && esHora(dia.cierre) && dia.cierre > dia.apertura))

export const listarHorarios = async (req, res) => {
  try {
    const horarios = await obtenerHorariosService()
    res.json({ mensaje: 'Horarios obtenidos correctamente', total: horarios.length, horarios })
  } catch (error) {
    responderError(res, error, 'Error al obtener los horarios')
  }
}

export const editarHorarios = async (req, res) => {
  try {
    const { horarios: dias } = req.body ?? {}
    if (!Array.isArray(dias) || dias.length === 0 || !dias.every(esDiaValido)) {
      return res.status(400).json({ mensaje: 'Revisa los horarios: cada día abierto debe cerrar después de abrir' })
    }
    const horarios = await editarHorariosService(dias)
    res.json({ mensaje: 'Horarios guardados correctamente', total: horarios.length, horarios })
  } catch (error) {
    responderError(res, error, 'Error al guardar los horarios')
  }
}

export const listarTurnos = async (req, res) => {
  try {
    const turnos = await obtenerTurnosService()
    res.json({ mensaje: 'Turnos obtenidos correctamente', total: turnos.length, turnos })
  } catch (error) {
    responderError(res, error, 'Error al obtener los turnos')
  }
}

// Devuelve el turno listo para guardar, o el mensaje de lo que está mal
const leerTurno = (cuerpo) => {
  const {
    nombre, hora_inicio: horaInicio, ultimo_ingreso: ultimoIngreso,
    personas_min: personasMin, personas_max: personasMax, activo = true
  } = cuerpo ?? {}
  if (!esTexto(nombre) || !esHora(horaInicio) || !esHora(ultimoIngreso) ||
      !esEntero(personasMin) || !esEntero(personasMax) || typeof activo !== 'boolean') {
    return { mensaje: 'Indica el nombre, las horas (HH:MM) y las personas del turno' }
  }
  if (ultimoIngreso < horaInicio) {
    return { mensaje: 'El último ingreso no puede ser antes del inicio del turno' }
  }
  if (Number(personasMax) < Number(personasMin)) {
    return { mensaje: 'El máximo de personas no puede ser menor que el mínimo' }
  }
  return { turno: { nombre: nombre.trim(), horaInicio, ultimoIngreso, personasMin, personasMax, activo } }
}

export const registrarTurno = async (req, res) => {
  try {
    const { turno: datos, mensaje } = leerTurno(req.body)
    if (mensaje) return res.status(400).json({ mensaje })
    const turno = await crearTurnoService(datos)
    res.status(201).json({ mensaje: 'Turno creado correctamente', turno })
  } catch (error) {
    responderError(res, error, 'Error al crear el turno')
  }
}

export const editarTurno = async (req, res) => {
  try {
    const { turno: datos, mensaje } = leerTurno(req.body)
    if (mensaje) return res.status(400).json({ mensaje })
    const turno = await editarTurnoService(req.params.id, datos)
    if (!turno) return res.status(404).json({ mensaje: 'Turno no encontrado' })
    res.json({ mensaje: 'Turno modificado correctamente', turno })
  } catch (error) {
    responderError(res, error, 'Error al modificar el turno')
  }
}

export const eliminarTurno = async (req, res) => {
  try {
    const eliminado = await eliminarTurnoService(req.params.id)
    if (!eliminado) return res.status(404).json({ mensaje: 'Turno no encontrado' })
    res.json({ mensaje: 'Turno eliminado correctamente' })
  } catch (error) {
    responderError(res, error, 'Error al eliminar el turno')
  }
}
