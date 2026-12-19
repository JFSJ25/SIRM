import { buscarZonaService } from '../services/disponibilidad.service.js'
import {
  buscarClientesService, cambiarEstadoService, crearReservaPersonalService, obtenerAlertasService,
  obtenerCuadriculaService, obtenerMesasDisponiblesService, obtenerReservasPorReubicarService, obtenerReservasService,
  obtenerResumenDiaService, reasignarMesaService
} from '../services/personal.service.js'
import { modificarReservaService } from '../services/reservas.service.js'
import { responderError } from '../utils/errores.js'
import { esEntero, esFecha, esHora, esTelefono, esTexto } from '../utils/validaciones.js'

const MENSAJE_FORMATO = 'Indica la fecha (AAAA-MM-DD), la hora (HH:MM) y el número de personas'

export const listarReservas = async (req, res) => {
  try {
    const { fecha, estado, zona, cliente } = req.query
    if (fecha && !esFecha(fecha)) {
      return res.status(400).json({ mensaje: 'La fecha debe tener el formato AAAA-MM-DD' })
    }
    const reservas = await obtenerReservasService({ fecha, estado, zona, cliente })
    res.json({ mensaje: 'Reservas obtenidas correctamente', total: reservas.length, reservas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las reservas')
  }
}

export const verResumenDia = async (req, res) => {
  try {
    const resumen = await obtenerResumenDiaService()
    res.json({ mensaje: 'Resumen obtenido correctamente', resumen })
  } catch (error) {
    responderError(res, error, 'Error al obtener el resumen del día')
  }
}

// Una fila por mesa y franja del día (RF-41)
export const verCuadricula = async (req, res) => {
  try {
    const { fecha } = req.query
    if (!esFecha(fecha)) {
      return res.status(400).json({ mensaje: 'La fecha debe tener el formato AAAA-MM-DD' })
    }
    const cuadricula = await obtenerCuadriculaService(fecha)
    res.json({ mensaje: 'Cuadrícula obtenida correctamente', total: cuadricula.length, cuadricula })
  } catch (error) {
    responderError(res, error, 'Error al obtener la cuadrícula')
  }
}

export const listarAlertas = async (req, res) => {
  try {
    const alertas = await obtenerAlertasService()
    res.json({ mensaje: 'Alertas obtenidas correctamente', total: alertas.length, alertas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las alertas')
  }
}

// Reservas cuya mesa quedó fuera de servicio (RF-60)
export const listarReservasPorReubicar = async (req, res) => {
  try {
    const reservas = await obtenerReservasPorReubicarService()
    res.json({ mensaje: 'Reservas por reubicar obtenidas correctamente', total: reservas.length, reservas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las reservas por reubicar')
  }
}

export const listarClientes = async (req, res) => {
  try {
    const clientes = await buscarClientesService(req.query.busqueda, req.usuario.rol === 'administrador')
    res.json({ mensaje: 'Clientes obtenidos correctamente', total: clientes.length, clientes })
  } catch (error) {
    responderError(res, error, 'Error al buscar clientes')
  }
}

// Para un cliente con cuenta llega cliente_id; sin cuenta, nombre y teléfono
export const registrarReservaPersonal = async (req, res) => {
  try {
    const {
      cliente_id: clienteId, nombre, telefono, fecha, hora, personas, zona: nombreZona, observaciones, origen
    } = req.body ?? {}
    if (!esFecha(fecha) || !esHora(hora) || !esEntero(personas)) {
      return res.status(400).json({ mensaje: MENSAJE_FORMATO })
    }
    if (clienteId && !esEntero(clienteId)) {
      return res.status(400).json({ mensaje: 'El identificador del cliente no es válido' })
    }
    if (!clienteId && (!esTexto(nombre) || !esTelefono(telefono))) {
      return res.status(400).json({ mensaje: 'Escribe el nombre y un teléfono válido del cliente' })
    }
    const zona = await buscarZonaService(nombreZona)
    if (zona === undefined) {
      return res.status(400).json({ mensaje: 'La zona no existe' })
    }
    const reserva = await crearReservaPersonalService(req.usuario.id, {
      clienteId, nombre, telefono, fecha, hora, personas, zona, observaciones, origen
    })
    res.status(201).json({ mensaje: 'Reserva registrada correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al registrar la reserva')
  }
}

// Recibe la reserva completa. Si no llega la zona, queda sin preferencia.
export const editarReservaPersonal = async (req, res) => {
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

// Confirmar, registrar la llegada, marcar inasistencia, corregir o cancelar (con motivo)
export const cambiarEstado = async (req, res) => {
  try {
    const { estado, motivo } = req.body ?? {}
    if (!esTexto(estado)) {
      return res.status(400).json({ mensaje: 'Indica el nuevo estado de la reserva' })
    }
    const reserva = await cambiarEstadoService(req.usuario.id, req.params.codigo, estado, motivo)
    res.json({ mensaje: 'Estado actualizado correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al cambiar el estado de la reserva')
  }
}

export const listarMesasDisponibles = async (req, res) => {
  try {
    const mesas = await obtenerMesasDisponiblesService(req.usuario.id, req.params.codigo)
    res.json({ mensaje: 'Mesas obtenidas correctamente', total: mesas.length, mesas })
  } catch (error) {
    responderError(res, error, 'Error al obtener las mesas disponibles')
  }
}

export const reasignarMesa = async (req, res) => {
  try {
    const { mesa_id: mesaId } = req.body ?? {}
    if (!esEntero(mesaId)) {
      return res.status(400).json({ mensaje: 'Elige la nueva mesa' })
    }
    const reserva = await reasignarMesaService(req.usuario.id, req.params.codigo, mesaId)
    res.json({ mensaje: 'Mesa reasignada correctamente', reserva })
  } catch (error) {
    responderError(res, error, 'Error al reasignar la mesa')
  }
}
