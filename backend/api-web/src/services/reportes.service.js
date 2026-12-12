import {
  obtenerAuditoriaRepository, reporteCancelacionesRepository, reporteOcupacionRepository, reporteReservasRepository
} from '../repositories/reportes.repository.js'

const REPORTES = {
  reservas: reporteReservasRepository,
  ocupacion: reporteOcupacionRepository,
  cancelaciones: reporteCancelacionesRepository
}

export const existeReporte = (tipo) => Object.hasOwn(REPORTES, tipo)

export const obtenerReporteService = (tipo, filtros) => REPORTES[tipo](filtros)

// Para Excel en español: columnas separadas con punto y coma, y coma decimal.
// El primer carácter (BOM) le indica que el texto está en UTF-8.
export const convertirACsv = (filas) => {
  if (filas.length === 0) return '﻿Sin datos en el periodo\r\n'
  const lineas = [Object.keys(filas[0]), ...filas.map((fila) => Object.values(fila))]
  return '﻿' + lineas.map((valores) => valores.map((valor) => String(valor).replace('.', ',')).join(';') + '\r\n').join('')
}

// Un filtro vacío o ausente es null: no se aplica
export const obtenerAuditoriaService = ({ reserva, usuario, desde, hasta }) =>
  obtenerAuditoriaRepository({
    reserva: reserva?.trim() || null,
    usuario: usuario?.trim() || null,
    desde: desde || null,
    hasta: hasta || null
  })
