import { Router } from 'express'
import {
  buscarReservaPorCodigo, cancelarReserva, editarReserva, listarMisReservas, registrarReserva
} from '../controllers/reservas.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'

const router = Router()
router.use(autenticar, autorizar('cliente'))

// /mias va antes que /:codigo; si no, Express tomaría "mias" como un código
router.get('/mias', listarMisReservas)
router.get('/:codigo', buscarReservaPorCodigo)
router.post('/', registrarReserva)
router.put('/:codigo', editarReserva)
router.patch('/:codigo/cancelar', cancelarReserva)

export default router
