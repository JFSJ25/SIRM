import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { buscarUsuarioPorCorreoRepository, crearUsuarioRepository } from '../repositories/usuarios.repository.js'

// El token solo lleva el id: el rol y el estado se leen de la base en cada petición
const crearToken = (usuario) => jwt.sign({ id: usuario.id }, process.env.JWT_SECRETO, { expiresIn: '8h' })

export const registrarClienteService = async ({ nombre, correo, telefono, contrasena }) => {
  const usuario = await crearUsuarioRepository({
    nombre: nombre.trim(),
    correo: correo.trim(),
    telefono: telefono.trim(),
    contrasenaHash: await bcrypt.hash(contrasena, 10),
    rol: 'cliente'
  })
  return { usuario, token: crearToken(usuario) }
}

// Devuelve null si el correo no existe o la contraseña no coincide
export const ingresarService = async (correo, contrasena) => {
  const encontrado = await buscarUsuarioPorCorreoRepository(correo.trim())
  if (!encontrado) return null

  const { contrasena_hash: hash, ...usuario } = encontrado
  if (!await bcrypt.compare(contrasena, hash)) return null
  return { usuario, token: crearToken(usuario) }
}
