// Uso: autorizar('cliente'). Va siempre después de autenticar.
// Esta API es solo para clientes (RF-04): todas sus rutas autenticadas lo usan, así que
// un token de una cuenta de personal o administrador no sirve en ninguna.
export const autorizar = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para esta operación' })
  }
  next()
}
