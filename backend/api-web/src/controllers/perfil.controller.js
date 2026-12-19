import { cambiarContrasenaService, editarPerfilService, eliminarCuentaService } from '../services/perfil.service.js'
import { revisarContrasena } from '../utils/contrasenas.js'
import { responderError } from '../utils/errores.js'
import { esTelefono, esTexto } from '../utils/validaciones.js'

// autenticar ya cargó el usuario
export const verPerfil = async (req, res) => {
  res.json({ mensaje: 'Perfil obtenido correctamente', usuario: req.usuario })
}

export const editarPerfil = async (req, res) => {
  try {
    const { nombre, telefono } = req.body ?? {}
    if (!esTexto(nombre)) {
      return res.status(400).json({ mensaje: 'El nombre es obligatorio' })
    }
    if (!esTelefono(telefono)) {
      return res.status(400).json({ mensaje: 'Escribe un teléfono válido' })
    }
    const usuario = await editarPerfilService(req.usuario.id, { nombre, telefono })
    res.json({ mensaje: 'Perfil actualizado correctamente', usuario })
  } catch (error) {
    responderError(res, error, 'Error al actualizar el perfil')
  }
}

export const cambiarContrasena = async (req, res) => {
  try {
    const { contrasena_actual: actual, contrasena_nueva: nueva } = req.body ?? {}
    if (!esTexto(actual)) {
      return res.status(400).json({ mensaje: 'Escribe tu contraseña actual' })
    }
    const problema = revisarContrasena(nueva, req.usuario)
    if (problema) {
      return res.status(400).json({ mensaje: problema })
    }
    const cambiada = await cambiarContrasenaService(req.usuario.id, actual, nueva)
    if (!cambiada) {
      return res.status(400).json({ mensaje: 'La contraseña actual no es correcta' })
    }
    res.json({ mensaje: 'Contraseña actualizada correctamente' })
  } catch (error) {
    responderError(res, error, 'Error al cambiar la contraseña')
  }
}

export const eliminarCuenta = async (req, res) => {
  try {
    await eliminarCuentaService(req.usuario.id)
    res.json({ mensaje: 'Cuenta eliminada correctamente' })
  } catch (error) {
    responderError(res, error, 'Error al eliminar la cuenta')
  }
}
