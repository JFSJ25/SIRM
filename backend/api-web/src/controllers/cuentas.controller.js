import {
  cambiarEstadoCuentaService, crearPersonalService, editarPersonalService, obtenerPersonalService,
  restablecerContrasenaService
} from '../services/cuentas.service.js'
import { revisarContrasena } from '../utils/contrasenas.js'
import { responderError } from '../utils/errores.js'
import { esCorreo, esTexto } from '../utils/validaciones.js'

export const listarPersonal = async (req, res) => {
  try {
    const personal = await obtenerPersonalService()
    res.json({ mensaje: 'Personal obtenido correctamente', total: personal.length, personal })
  } catch (error) {
    responderError(res, error, 'Error al obtener el personal')
  }
}

export const registrarPersonal = async (req, res) => {
  try {
    const { nombre, correo, contrasena } = req.body ?? {}
    if (!esTexto(nombre) || !esCorreo(correo)) {
      return res.status(400).json({ mensaje: 'Escribe el nombre y un correo válido' })
    }
    const problema = revisarContrasena(contrasena, { nombre, correo })
    if (problema) {
      return res.status(400).json({ mensaje: problema })
    }
    const usuario = await crearPersonalService({ nombre, correo, contrasena })
    res.status(201).json({ mensaje: 'Cuenta creada correctamente', usuario })
  } catch (error) {
    responderError(res, error, 'Error al crear la cuenta')
  }
}

// La contraseña es opcional: se envía solo para cambiarla
export const editarPersonal = async (req, res) => {
  try {
    const { nombre, correo, contrasena } = req.body ?? {}
    if (!esTexto(nombre) || !esCorreo(correo)) {
      return res.status(400).json({ mensaje: 'Escribe el nombre y un correo válido' })
    }
    const problema = contrasena ? revisarContrasena(contrasena, { nombre, correo }) : null
    if (problema) {
      return res.status(400).json({ mensaje: problema })
    }
    const usuario = await editarPersonalService(req.params.id, { nombre, correo, contrasena })
    if (!usuario) return res.status(404).json({ mensaje: 'Cuenta no encontrada' })
    res.json({ mensaje: 'Cuenta modificada correctamente', usuario })
  } catch (error) {
    responderError(res, error, 'Error al modificar la cuenta')
  }
}

// Sirve para el personal (RF-51) y para los clientes (RF-52)
export const cambiarEstadoCuenta = async (req, res) => {
  try {
    const { estado } = req.body ?? {}
    if (!['activo', 'inactivo'].includes(estado)) {
      return res.status(400).json({ mensaje: 'El estado debe ser activo o inactivo' })
    }
    const usuario = await cambiarEstadoCuentaService(req.params.id, estado)
    if (!usuario) return res.status(404).json({ mensaje: 'Cuenta no encontrada' })
    const mensaje = estado === 'activo' ? 'Cuenta reactivada correctamente' : 'Cuenta desactivada correctamente'
    res.json({ mensaje, usuario })
  } catch (error) {
    responderError(res, error, 'Error al cambiar el estado de la cuenta')
  }
}

// RF-59: sirve para el personal y para los clientes, nunca para un administrador
export const restablecerContrasena = async (req, res) => {
  try {
    const resultado = await restablecerContrasenaService(req.params.id)
    if (!resultado) return res.status(404).json({ mensaje: 'Cuenta no encontrada' })
    res.json({ mensaje: 'Contraseña restablecida correctamente', ...resultado })
  } catch (error) {
    responderError(res, error, 'Error al restablecer la contraseña')
  }
}
