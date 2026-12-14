import { Router } from 'express'
import { consultarDisponibilidad } from '../controllers/disponibilidad.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'

const router = Router()

router.get('/', autenticar, autorizar('cliente'), consultarDisponibilidad)

export default router
