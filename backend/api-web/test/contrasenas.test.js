// Reglas de las contraseñas (RNF-01). ISO/IEC 27001:2022, controles 5.17, 8.5 y 8.24.
// Pruebas unitarias: no usan la base ni levantan la API.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  MENSAJE_BLOQUEADA, MENSAJE_CONTRASENA, MENSAJE_LARGA, cifrarContrasena, compararContrasena,
  generarContrasenaTemporal, revisarContrasena
} from '../src/utils/contrasenas.js'

// 4 bytes que cumplen mayúscula, minúscula, número y símbolo, más el relleno
const DE_72_BYTES = `Aa1*${'x'.repeat(68)}`
const DE_73_BYTES = `Aa1*${'x'.repeat(69)}`

test('72 bytes: una contraseña de exactamente 72 se acepta y una de 73 se rechaza', () => {
  assert.equal(Buffer.byteLength(DE_72_BYTES), 72)
  assert.equal(revisarContrasena(DE_72_BYTES), null)
  assert.equal(Buffer.byteLength(DE_73_BYTES), 73)
  assert.equal(revisarContrasena(DE_73_BYTES), MENSAJE_LARGA)
})

test('72 bytes: se cuentan bytes UTF-8, no caracteres', () => {
  const justa = `Aa1*${'ñ'.repeat(34)}`
  assert.deepEqual([justa.length, Buffer.byteLength(justa)], [38, 72])
  assert.equal(revisarContrasena(justa), null)

  const pasada = `Aa1*x${'ñ'.repeat(34)}`
  assert.deepEqual([pasada.length, Buffer.byteLength(pasada)], [39, 73])
  assert.equal(revisarContrasena(pasada), MENSAJE_LARGA)
})

test('72 bytes: al comparar no se trunca', async () => {
  const hash = await cifrarContrasena(DE_72_BYTES)
  assert.match(hash, /^\$2b\$10\$/)
  assert.equal(await compararContrasena(DE_72_BYTES, hash), true)
  // bcrypt por sí solo las daría por iguales: ignora lo que sigue al byte 72
  assert.equal(await compararContrasena(`${DE_72_BYTES}otra`, hash), false)
})

test('Regla fuerte: lo que falta se rechaza, también si no es texto', () => {
  for (const debil of ['Mesa-27', 'mesa-azul-27', 'MESA-AZUL-27', 'Mesa-Azul', 'MesaAzul27', undefined, 12345678]) {
    assert.equal(revisarContrasena(debil), MENSAJE_CONTRASENA, String(debil))
  }
})

test('Lista de bloqueo: organización, sistema y dominio, con cualquier año', () => {
  const bloqueadas = [
    'Sirm2024*', 'Sirm2025*', 'Sirm2026*', 'Sirm2027*', 'SIRM2026sirm!', '2026*Sirm', 'S1rm2026!', '$iRm2026!', '*Sirm-2026*',
    'Hermos#123', 'Hermos2026*', 'H3rmos2026*', 'Restobar2026*', 'Hermos-Restobar1', 'Hermos.Sirm.2026',
    'Sirm.test2026', 'Ec.sirm.app1'
  ]
  for (const contrasena of bloqueadas) {
    assert.equal(revisarContrasena(contrasena), MENSAJE_BLOQUEADA, contrasena)
  }
})

test('Lista de bloqueo: contraseñas comunes y sus variantes', () => {
  for (const contrasena of ['Password1!', 'P@ssw0rd2026!', 'Contraseña2026*', 'Clave2026*', 'Admin123*', '@Dmin2026!', 'Qwerty123*', '1Qaz2wsx*', 'Aa123456*']) {
    assert.equal(revisarContrasena(contrasena), MENSAJE_BLOQUEADA, contrasena)
  }
})

test('Lista de bloqueo: no rechaza una contraseña larga que solo menciona una de esas palabras', () => {
  for (const contrasena of ['Mesa-Azul-27*', 'Ñandú 2026!', 'Cenamos en Hermos 4 veces!', 'MiClaveTiene7Gatos*']) {
    assert.equal(revisarContrasena(contrasena), null, contrasena)
  }
})

test('RF-59: la contraseña temporal cumple la regla y no se repite', () => {
  const temporales = Array.from({ length: 200 }, generarContrasenaTemporal)
  for (const contrasena of temporales) {
    assert.equal(contrasena.length, 12)
    assert.equal(revisarContrasena(contrasena), null, contrasena)
  }
  assert.equal(new Set(temporales).size, temporales.length)
})
