import { Router } from 'express'
import { responderRecordatorio } from '../controllers/recordatorios.controller.js'

const router = Router()

// Pública: en lugar de la sesión usa el token firmado del enlace
router.post('/responder', responderRecordatorio)

export default router
