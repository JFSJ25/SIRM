import { Router } from 'express'
import { consultarDisponibilidad } from '../controllers/disponibilidad.controller.js'
import { autenticar } from '../middlewares/autenticar.js'

const router = Router()

router.get('/', autenticar, consultarDisponibilidad)

export default router
