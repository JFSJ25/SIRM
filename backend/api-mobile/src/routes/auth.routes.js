import { Router } from 'express'
import { ingresar, registrarCliente, verSesion } from '../controllers/auth.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'

const router = Router()

router.post('/registro', registrarCliente)
router.post('/ingresar', ingresar)
router.get('/yo', autenticar, autorizar('cliente'), verSesion)

export default router
