import bcrypt from 'bcrypt'
import {
  cambiarEstadoUsuarioRepository, crearUsuarioRepository, editarPersonalRepository, obtenerPersonalRepository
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
