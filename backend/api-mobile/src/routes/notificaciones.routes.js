import { Router } from 'express'
import { listarNotificaciones, marcarNotificacionLeida } from '../controllers/notificaciones.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'

const router = Router()
router.use(autenticar, autorizar('cliente'))

router.get('/', listarNotificaciones)
router.patch('/:id/leida', marcarNotificacionLeida)

export default router
