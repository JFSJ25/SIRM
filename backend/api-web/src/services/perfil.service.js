import bcrypt from 'bcrypt'
import {
  actualizarHashRepository, actualizarPerfilRepository, buscarHashRepository, eliminarCuentaRepository
} from '../repositories/usuarios.repository.js'

export const editarPerfilService = (id, { nombre, telefono }) =>
  actualizarPerfilRepository(id, { nombre: nombre.trim(), telefono: telefono.trim() })

// Devuelve false si la contraseña actual no coincide
export const cambiarContrasenaService = async (id, actual, nueva) => {
  const hash = await buscarHashRepository(id)
  if (!await bcrypt.compare(actual, hash)) return false
  await actualizarHashRepository(id, await bcrypt.hash(nueva, 10))
  return true
}

export const eliminarCuentaService = (id) => eliminarCuentaRepository(id)
