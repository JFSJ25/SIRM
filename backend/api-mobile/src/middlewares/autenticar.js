import jwt from 'jsonwebtoken'
import { buscarUsuarioPorIdRepository } from '../repositories/usuarios.repository.js'
import { responderError } from '../utils/errores.js'

const leerToken = (req) => {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ')
  if (tipo !== 'Bearer') return null
  try {
    return jwt.verify(token, process.env.JWT_SECRETO)
  } catch {
    return null // token inválido o vencido (RNF-05)
  }
}

// Verifica el token y carga el usuario en req.usuario. Se consulta la base en cada
// petición para que una cuenta desactivada pierda el acceso de inmediato.
export const autenticar = async (req, res, next) => {
  try {
    const datos = leerToken(req)
    const usuario = datos && await buscarUsuarioPorIdRepository(datos.id)
    if (!usuario || usuario.estado !== 'activo') {
      return res.status(401).json({ mensaje: 'Inicia sesión para continuar' })
    }
    req.usuario = usuario
    next()
  } catch (error) {
    responderError(res, error, 'El servicio no está disponible. Intenta en unos minutos')
  }
}
