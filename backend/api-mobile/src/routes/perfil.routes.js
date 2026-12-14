import { Router } from 'express'
import { cambiarContrasena, editarPerfil, eliminarCuenta, verPerfil } from '../controllers/perfil.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'

const router = Router()
router.use(autenticar, autorizar('cliente'))

router.get('/', verPerfil)
router.put('/', editarPerfil)
router.put('/contrasena', cambiarContrasena)
router.delete('/', eliminarCuenta)

export default router
