import { Router } from 'express'
import {
  cambiarEstado, editarReservaPersonal, listarAlertas, listarClientes, listarMesasDisponibles,
  listarReservas, listarReservasPorReubicar, reasignarMesa, registrarReservaPersonal, verCuadricula, verResumenDia
} from '../controllers/personal.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'

const router = Router()
router.use(autenticar, autorizar('personal', 'administrador'))

router.get('/resumen-dia', verResumenDia)
router.get('/cuadricula', verCuadricula)
router.get('/alertas-inasistencia', listarAlertas)
router.get('/reservas-por-reubicar', listarReservasPorReubicar)
router.get('/clientes', listarClientes)
router.get('/reservas', listarReservas)
router.post('/reservas', registrarReservaPersonal)
router.put('/reservas/:codigo', editarReservaPersonal)
router.patch('/reservas/:codigo/estado', cambiarEstado)
router.get('/reservas/:codigo/mesas-disponibles', listarMesasDisponibles)
router.patch('/reservas/:codigo/mesa', reasignarMesa)

export default router
