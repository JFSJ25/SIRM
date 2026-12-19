import {
  buscarClientesRepository, cambiarEstadoRepository, crearReservaPersonalRepository, obtenerAlertasRepository, obtenerCuadriculaRepository,
  obtenerMesasDisponiblesRepository, obtenerReservasPorReubicarRepository, obtenerReservasRepository,
  obtenerResumenDiaRepository, reasignarMesaRepository
} from '../repositories/personal.repository.js'

// Un filtro vacío o ausente es null: la base no lo aplica
export const obtenerReservasService = ({ fecha, estado, zona, cliente }) =>
  obtenerReservasRepository({
    fecha: fecha || null,
    estado: estado || null,
    zona: zona || null,
    cliente: cliente?.trim() || null
  })

export const obtenerResumenDiaService = () => obtenerResumenDiaRepository()

export const obtenerCuadriculaService = (fecha) => obtenerCuadriculaRepository(fecha)

export const obtenerAlertasService = () => obtenerAlertasRepository()

export const obtenerReservasPorReubicarService = () => obtenerReservasPorReubicarRepository()

export const buscarClientesService = (busqueda, conCorreo) => buscarClientesRepository(busqueda?.trim() ?? '', conCorreo)

// Con clienteId, la base toma el nombre y el teléfono de la cuenta.
// zona es null cuando no hay preferencia.
export const crearReservaPersonalService = (actorId, { zona, ...datos }) =>
  crearReservaPersonalRepository(actorId, { ...datos, zonaId: zona?.id ?? null })

export const cambiarEstadoService = (actorId, codigo, estado, motivo) =>
  cambiarEstadoRepository(actorId, codigo, estado, motivo)

export const obtenerMesasDisponiblesService = (actorId, codigo) => obtenerMesasDisponiblesRepository(actorId, codigo)

export const reasignarMesaService = (actorId, codigo, mesaId) => reasignarMesaRepository(actorId, codigo, mesaId)
