import { Router } from 'express'
import { ingresar, registrarCliente, verSesion } from '../controllers/auth.controller.js'
import { autenticar } from '../middlewares/autenticar.js'

const router = Router()

router.post('/registro', registrarCliente)
router.post('/ingresar', ingresar)
router.get('/yo', autenticar, verSesion)

export default router
