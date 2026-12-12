import { editarConfiguracionRepository, obtenerConfiguracionRepository } from '../repositories/configuracion.repository.js'

export const obtenerConfiguracionService = () => obtenerConfiguracionRepository()

export const editarConfiguracionService = async (parametros) => {
  await editarConfiguracionRepository(parametros)
  return obtenerConfiguracionRepository()
}
