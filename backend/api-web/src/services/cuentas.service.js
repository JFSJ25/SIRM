import bcrypt from 'bcrypt'
import {
  cambiarEstadoUsuarioRepository, crearUsuarioRepository, editarPersonalRepository, obtenerContrasenaRestablecidaRepository,
  obtenerPersonalRepository, restablecerContrasenaRepository
} from '../repositories/usuarios.repository.js'

export const obtenerPersonalService = () => obtenerPersonalRepository()

export const crearPersonalService = async ({ nombre, correo, contrasena }) =>
  crearUsuarioRepository({
    nombre: nombre.trim(),
    correo: correo.trim(),
    telefono: null,
    contrasenaHash: await bcrypt.hash(contrasena, 10),
    rol: 'personal'
  })

// Sin contraseña nueva, conserva la que tenía
export const editarPersonalService = async (id, { nombre, correo, contrasena }) =>
  editarPersonalRepository(id, {
    nombre: nombre.trim(),
    correo: correo.trim(),
    contrasenaHash: contrasena ? await bcrypt.hash(contrasena, 10) : null
  })

export const cambiarEstadoCuentaService = (id, estado) => cambiarEstadoUsuarioRepository(id, estado)

// RF-59: devuelve la contraseña asignada para que el administrador se la comunique a la persona
export const restablecerContrasenaService = async (id) => {
  const contrasena = await obtenerContrasenaRestablecidaRepository()
  const usuario = await restablecerContrasenaRepository(id, await bcrypt.hash(contrasena, 10))
  return usuario && { usuario, contrasena }
}
