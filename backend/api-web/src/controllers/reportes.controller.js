import { convertirACsv, existeReporte, obtenerAuditoriaService, obtenerReporteService } from '../services/reportes.service.js'
import { responderError } from '../utils/errores.js'
import { esFecha } from '../utils/validaciones.js'

// Los tres reportes reciben lo mismo. Responde el error y devuelve null si algo está mal
const leerFiltros = (req, res) => {
  const { desde, hasta, agrupar = 'dia' } = req.query
  if (!existeReporte(req.params.tipo)) {
    res.status(404).json({ mensaje: 'Reporte no encontrado' })
    return null
  }
  if (!esFecha(desde) || !esFecha(hasta) || hasta < desde) {
    res.status(400).json({ mensaje: 'Indica el periodo: la fecha final no puede ser antes de la inicial' })
    return null
  }
  if (!['dia', 'semana'].includes(agrupar)) {
    res.status(400).json({ mensaje: 'Agrupa por dia o por semana' })
    return null
  }
  return { desde, hasta, agrupar }
}

// :tipo es reservas, ocupacion o cancelaciones
export const verReporte = async (req, res) => {
  try {
    const filtros = leerFiltros(req, res)
    if (!filtros) return
    const reporte = await obtenerReporteService(req.params.tipo, filtros)
    res.json({ mensaje: 'Reporte obtenido correctamente', total: reporte.length, reporte })
  } catch (error) {
    responderError(res, error, 'Error al obtener el reporte')
  }
}

export const descargarReporte = async (req, res) => {
  try {
    const filtros = leerFiltros(req, res)
    if (!filtros) return
    const reporte = await obtenerReporteService(req.params.tipo, filtros)
    res.attachment(`${req.params.tipo}_${filtros.desde}_${filtros.hasta}.csv`).send(convertirACsv(reporte))
  } catch (error) {
    responderError(res, error, 'Error al descargar el reporte')
  }
}

export const listarAuditoria = async (req, res) => {
  try {
    const { reserva, usuario, desde, hasta } = req.query
    if ((desde && !esFecha(desde)) || (hasta && !esFecha(hasta))) {
      return res.status(400).json({ mensaje: 'Las fechas deben tener el formato AAAA-MM-DD' })
    }
    const auditoria = await obtenerAuditoriaService({ reserva, usuario, desde, hasta })
    res.json({ mensaje: 'Auditoría obtenida correctamente', total: auditoria.length, auditoria })
  } catch (error) {
    responderError(res, error, 'Error al obtener la auditoría')
  }
}
