import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  encolarRecordatoriosRepository, marcarCorreoEnviadoRepository, marcarCorreoFallidoRepository,
  obtenerCorreosPorEnviarRepository
} from '../repositories/correos.repository.js'
import { crearTokenRecordatorio } from './recordatorios.service.js'

const CARPETA = path.join(import.meta.dirname, '../../correos-simulados')
const PAGINA_RECORDATORIO = 'http://localhost:4200/recordatorio'

// El correo lo escribe el usuario al registrarse: así no puede meter etiquetas en el HTML
const escapar = (texto) => texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Solo los recordatorios llevan el enlace para responder (RF-29)
const crearEnlace = (correo) => correo.asunto.startsWith('Recordatorio')
  ? `<p><a href="${PAGINA_RECORDATORIO}?token=${crearTokenRecordatorio(correo)}">Confirmar asistencia o cancelar la reserva</a></p>`
  : ''

const crearHtml = (correo) => `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>${escapar(correo.asunto)}</title></head>
<body style="font-family: sans-serif; max-width: 600px; margin: 40px auto">
  <p><strong>Para:</strong> ${escapar(correo.destinatario)}</p>
  <p><strong>Asunto:</strong> ${escapar(correo.asunto)}</p>
  <hr>
  <p>${escapar(correo.contenido)}</p>
  ${crearEnlace(correo)}
  <p>Hermos Restobar</p>
</body>
</html>
`

// Simula el envío: escribe un archivo por correo. El nombre lleva el id de la notificación,
// así que repetir un envío interrumpido reescribe el mismo archivo.
export const procesarCorreosService = async (carpeta = CARPETA) => {
  await encolarRecordatoriosRepository()

  for (const correo of await obtenerCorreosPorEnviarRepository()) {
    const archivo = `correo-${correo.id}.html`
    try {
      await mkdir(carpeta, { recursive: true })
      await writeFile(path.join(carpeta, archivo), crearHtml(correo))
    } catch (error) {
      console.error(`No se pudo generar ${archivo}: ${error.message}`)
      await marcarCorreoFallidoRepository(correo.id)
      continue
    }
    await marcarCorreoEnviadoRepository(correo.id)
    console.log(`Correo simulado ${archivo} para ${correo.destinatario}: ${correo.asunto}`)
  }
}
