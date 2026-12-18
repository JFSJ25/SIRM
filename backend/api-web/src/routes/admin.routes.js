import { Router } from 'express'
import {
  eliminarBloqueo, eliminarFechaCerrada, listarBloqueos, listarFechasCerradas, registrarBloqueo, registrarFechaCerrada
} from '../controllers/bloqueos.controller.js'
import { editarConfiguracion, verConfiguracion } from '../controllers/configuracion.controller.js'
import {
  cambiarEstadoCuenta, editarPersonal, listarPersonal, registrarPersonal, restablecerContrasena
} from '../controllers/cuentas.controller.js'
import {
  editarHorarios, editarTurno, eliminarTurno, listarHorarios, listarTurnos, registrarTurno
} from '../controllers/horarios.controller.js'
import {
  cambiarEstadoMesa, editarMesa, eliminarMesa, listarMesas, listarZonas, registrarMesa
} from '../controllers/mesas.controller.js'
import { descargarReporte, listarAuditoria, verReporte } from '../controllers/reportes.controller.js'
import { autenticar } from '../middlewares/autenticar.js'
import { autorizar } from '../middlewares/autorizar.js'
import { esEntero } from '../utils/validaciones.js'

const router = Router()
router.use(autenticar, autorizar('administrador'))

// Se ejecuta en todas las rutas que tienen :id
router.param('id', (req, res, next, id) => {
  if (!esEntero(id)) return res.status(400).json({ mensaje: 'El identificador no es válido' })
  next()
})

router.get('/zonas', listarZonas)
router.get('/mesas', listarMesas)
router.post('/mesas', registrarMesa)
router.put('/mesas/:id', editarMesa)
router.delete('/mesas/:id', eliminarMesa)
router.patch('/mesas/:id/estado', cambiarEstadoMesa)

router.get('/horarios', listarHorarios)
router.put('/horarios', editarHorarios)
router.get('/turnos', listarTurnos)
router.post('/turnos', registrarTurno)
router.put('/turnos/:id', editarTurno)
router.delete('/turnos/:id', eliminarTurno)
router.get('/configuracion', verConfiguracion)
router.put('/configuracion', editarConfiguracion)

router.get('/fechas-cerradas', listarFechasCerradas)
router.post('/fechas-cerradas', registrarFechaCerrada)
router.delete('/fechas-cerradas/:fecha', eliminarFechaCerrada)
router.get('/bloqueos', listarBloqueos)
router.post('/bloqueos', registrarBloqueo)
router.delete('/bloqueos/:id', eliminarBloqueo)

router.get('/personal', listarPersonal)
router.post('/personal', registrarPersonal)
router.put('/personal/:id', editarPersonal)
router.patch('/usuarios/:id/estado', cambiarEstadoCuenta)
router.patch('/usuarios/:id/contrasena', restablecerContrasena)

router.get('/reportes/:tipo', verReporte)
router.get('/reportes/:tipo/csv', descargarReporte)
router.get('/auditoria', listarAuditoria)

export default router
