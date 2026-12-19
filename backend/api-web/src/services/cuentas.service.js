import {
  cambiarEstadoUsuarioRepository, crearUsuarioRepository, editarPersonalRepository, obtenerPersonalRepository,
  restablecerContrasenaRepository
} from '../repositories/usuarios.repository.js'
import { enviarContrasenaService } from './correos.service.js'
import { cifrarContrasena, generarContrasenaTemporal } from '../utils/contrasenas.js'

export const obtenerPersonalService = () => obtenerPersonalRepository()

export const crearPersonalService = async ({ nombre, correo, contrasena }) =>
  crearUsuarioRepository({
    nombre: nombre.trim(),
    correo: correo.trim(),
    telefono: null,
    contrasenaHash: await cifrarContrasena(contrasena),
    rol: 'personal'
  })

// Sin contraseña nueva, conserva la que tenía
export const editarPersonalService = async (id, { nombre, correo, contrasena }) =>
  editarPersonalRepository(id, {
    nombre: nombre.trim(),
    correo: correo.trim(),
    contrasenaHash: contrasena ? await cifrarContrasena(contrasena) : null
  })

export const cambiarEstadoCuentaService = (id, estado) => cambiarEstadoUsuarioRepository(id, estado)

// RF-59: asigna una contraseña temporal al azar, la envía por correo (simulado) y la devuelve al administrador
export const restablecerContrasenaService = async (id) => {
  const contrasena = generarContrasenaTemporal()
  const usuario = await restablecerContrasenaRepository(id, await cifrarContrasena(contrasena))
  if (!usuario) return undefined
  return { usuario, contrasena, correo_enviado: await enviarContrasenaService(usuario, contrasena) }
}
