import { editarConfiguracionService, obtenerConfiguracionService } from '../services/configuracion.service.js'
import { responderError } from '../utils/errores.js'

// Los parámetros en horas admiten decimales (0.5 = media hora); los demás son enteros
const esValorValido = ([clave, valor]) =>
  Number.isInteger(valor) || (clave.includes('horas') && Number.isFinite(valor))

export const verConfiguracion = async (req, res) => {
  try {
    const configuracion = await obtenerConfiguracionService()
    res.json({ mensaje: 'Configuración obtenida correctamente', total: configuracion.length, configuracion })
  } catch (error) {
    responderError(res, error, 'Error al obtener la configuración')
  }
}

// Recibe { parametros: { tolerancia_llegada_minutos: 20, ... } }
export const editarConfiguracion = async (req, res) => {
  try {
    const { parametros } = req.body ?? {}
    const pares = Object.entries(parametros ?? {})
    if (pares.length === 0 || !pares.every(esValorValido)) {
      return res.status(400).json({ mensaje: 'Revisa los parámetros: deben ser números enteros (las horas admiten decimales)' })
    }
    const configuracion = await editarConfiguracionService(parametros)
    res.json({ mensaje: 'Configuración guardada correctamente', total: configuracion.length, configuracion })
  } catch (error) {
    responderError(res, error, 'Error al guardar la configuración')
  }
}
