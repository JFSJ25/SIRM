import cron from 'node-cron'
import { procesarCorreosService } from '../services/correos.service.js'

// Cada minuto. Con noOverlap no empieza otra vuelta si la anterior no terminó.
export const iniciarTareaCorreos = () => cron.schedule('* * * * *', async () => {
  try {
    await procesarCorreosService()
  } catch (error) {
    console.error('Error en la tarea de correos:', error.message)
  }
}, { noOverlap: true })
