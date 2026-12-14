// RNF-06 y RNF-09: cómo responde la API a cada error. No usa la base: se llama a responderError
// con una respuesta falsa que guarda el código y el cuerpo.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { responderError } from '../src/utils/errores.js'

const responder = (error) => {
  const res = {
    status (codigo) { this.codigo = codigo; return this },
    json (cuerpo) { this.cuerpo = cuerpo; return this }
  }
  const consola = console.error
  console.error = () => {} // el detalle va a la consola; aquí no hace falta verlo
  try {
    responderError(res, error, 'Error al crear la reserva')
  } finally {
    console.error = consola
  }
  return [res.codigo, res.cuerpo]
}

test('RNF-06: un error inesperado responde 500 sin el detalle interno', () => {
  const error = Object.assign(new Error('relation "reservas_x" does not exist'), { code: '42P01' })
  assert.deepEqual(responder(error), [500, { mensaje: 'Error al crear la reserva' }])
})

test('RNF-09: con la base detenida responde 500 con un mensaje claro', () => {
  const error = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5432'), { code: 'ECONNREFUSED' })
  assert.deepEqual(responder(error), [500, { mensaje: 'Error al crear la reserva' }])
})

test('Las reglas de la base llegan con su mensaje y su código HTTP', () => {
  const regla = (detail) => Object.assign(new Error('Mensaje de la regla'), { code: 'P0001', detail })
  assert.deepEqual(responder(regla('RN-10')), [400, { mensaje: 'Mensaje de la regla' }])
  assert.deepEqual(responder(regla('RN-11')), [409, { mensaje: 'Mensaje de la regla' }])
  assert.deepEqual(responder(regla('NO_ENCONTRADA')), [404, { mensaje: 'Mensaje de la regla' }])
  assert.deepEqual(responder({ code: '23P01' }), [409, { mensaje: 'La mesa ya no está disponible en ese horario' }])
  assert.deepEqual(responder({ code: '23505', constraint: 'usuarios_correo_lower_unique' }),
    [409, { mensaje: 'Ya existe una cuenta con ese correo' }])
})
