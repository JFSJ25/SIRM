import { ingresarService, registrarClienteService } from '../services/auth.service.js'
import { revisarContrasena } from '../utils/contrasenas.js'
import { responderError } from '../utils/errores.js'
import { esCorreo, esTelefono, esTexto } from '../utils/validaciones.js'

export const registrarCliente = async (req, res) => {
  try {
    const { nombre, correo, telefono, contrasena } = req.body ?? {}
    if (!esTexto(nombre)) {
      return res.status(400).json({ mensaje: 'El nombre es obligatorio' })
    }
    if (!esCorreo(correo)) {
      return res.status(400).json({ mensaje: 'Escribe un correo válido' })
    }
    if (!esTelefono(telefono)) {
      return res.status(400).json({ mensaje: 'Escribe un teléfono válido' })
    }
    const problema = revisarContrasena(contrasena, { nombre, correo, telefono })
    if (problema) {
      return res.status(400).json({ mensaje: problema })
    }
    const sesion = await registrarClienteService({ nombre, correo, telefono, contrasena })
    res.status(201).json({ mensaje: 'Cuenta creada correctamente', ...sesion })
  } catch (error) {
    responderError(res, error, 'Error al crear la cuenta')
  }
}

export const ingresar = async (req, res) => {
  try {
    const { correo, contrasena } = req.body ?? {}
    if (!esTexto(correo) || !esTexto(contrasena)) {
      return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios' })
    }
    const sesion = await ingresarService(correo, contrasena)
    // El mismo mensaje en los dos casos, para no revelar qué correos tienen cuenta
    if (!sesion) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' })
    }
    if (sesion.minutosEspera) {
      return res.status(429).json({
        mensaje: `Demasiadas contraseñas incorrectas. Vuelve a intentarlo en ${sesion.minutosEspera} min`
      })
    }
    if (sesion.usuario.estado !== 'activo') {
      return res.status(403).json({ mensaje: 'Tu cuenta está desactivada. Contacta al restaurante' })
    }
    // RF-04 y CP-17: el personal y el administrador trabajan desde la web
    if (sesion.usuario.rol !== 'cliente') {
      return res.status(403).json({ mensaje: 'Esta aplicación es solo para clientes. Usa la página web' })
    }
    res.json({ mensaje: 'Sesión iniciada correctamente', ...sesion })
  } catch (error) {
    responderError(res, error, 'Error al iniciar sesión')
  }
}

// autenticar ya cargó el usuario
export const verSesion = async (req, res) => {
  res.json({ mensaje: 'Sesión activa', usuario: req.usuario })
}
