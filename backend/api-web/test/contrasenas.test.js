// Reglas de las contraseñas (RNF-01). ISO/IEC 27001 y 27002:2022, 5.17, 8.5 y 8.24; NIST SP 800-63B-4, 3.1.1.2.
// Pruebas unitarias: no usan la base ni levantan la API.
import assert from 'node:assert/strict'
import { randomInt } from 'node:crypto'
import { test } from 'node:test'
import {
  MENSAJE_CORTA, MENSAJE_LARGA, MENSAJE_PREDECIBLE, cifrarContrasena, compararContrasena,
  generarContrasenaTemporal, revisarContrasena
} from '../src/utils/contrasenas.js'

const TEXTO = 'el gato negro duerme junto a la ventana mientras llueve sobre el tejado viejo'
const DE_72_BYTES = TEXTO.slice(0, 72)
const DE_73_BYTES = TEXTO.slice(0, 73)
const ANA = { nombre: 'Ana Belén Cárdenas', correo: 'abcardenas.ruiz@sirm.test', telefono: '+593 98 417 2650' }

const predecibles = (contrasenas, persona) => {
  for (const contrasena of contrasenas) {
    assert.equal(revisarContrasena(contrasena, persona), MENSAJE_PREDECIBLE, contrasena)
  }
}

test('72 bytes: una contraseña de exactamente 72 se acepta y una de 73 se rechaza', () => {
  assert.equal(Buffer.byteLength(DE_72_BYTES), 72)
  assert.equal(revisarContrasena(DE_72_BYTES), null)
  assert.equal(Buffer.byteLength(DE_73_BYTES), 73)
  assert.equal(revisarContrasena(DE_73_BYTES), MENSAJE_LARGA)
})

test('72 bytes: se cuentan bytes UTF-8, no caracteres', () => {
  const justa = `${TEXTO.slice(0, 70)}ñ`
  assert.deepEqual([justa.length, Buffer.byteLength(justa)], [71, 72])
  assert.equal(revisarContrasena(justa), null)

  const pasada = `${TEXTO.slice(0, 71)}ñ`
  assert.deepEqual([pasada.length, Buffer.byteLength(pasada)], [72, 73])
  assert.equal(revisarContrasena(pasada), MENSAJE_LARGA)
})

test('72 bytes: al comparar no se trunca', async () => {
  const hash = await cifrarContrasena(DE_72_BYTES)
  assert.match(hash, /^\$2b\$10\$/)
  assert.equal(await compararContrasena(DE_72_BYTES, hash), true)
  // bcrypt por sí solo las daría por iguales: ignora lo que sigue al byte 72
  assert.equal(await compararContrasena(`${DE_72_BYTES}otra`, hash), false)
})

test('Mínimo: 14 caracteres se rechazan y 15 se aceptan; un emoji cuenta como uno', () => {
  assert.equal(revisarContrasena('gato azul come'), MENSAJE_CORTA)
  assert.equal(revisarContrasena('gato azul comen'), null)
  assert.equal(revisarContrasena('gato azul com🍕'), MENSAJE_CORTA)
  for (const invalida of [undefined, null, 123456789012345, '']) assert.equal(revisarContrasena(invalida), MENSAJE_CORTA)
})

test('Sin reglas de composición: solo minúsculas, con espacios, o todo al azar', () => {
  for (const valida of ['mesa azul junto al rio', 'Ñandú patea tuercas', 'qhzkxvbnwjrtplm', 'Gx7#pLq2!vRz9mTw']) {
    assert.equal(revisarContrasena(valida, ANA), null, valida)
  }
})

test('Patrones: nombre o palabra, más año, más relleno repetido', () => {
  predecibles([
    'Sirm2026/*/*/*/*///*/*', 'Sirm2027/*/*/*/*///*/*', 'S1rm2026*************', 'Hermos2026/*/*/*/*', 'H3rmos-Restobar-2025',
    'Juan2026/*/*/*/*//', 'Maria1990!!!!!!!!!!', 'Alejandro2026/*/*/*/*', 'sirm.test.2026.2027', 'ec.sirm.app 2026 2026',
    'P@ssw0rd2026!!!!!!!', 'P@$$w0rd2026!!!!!!!', 'MiContraseña2026!!!', 'Administrador2026'
  ])
})

test('Patrones: repeticiones, secuencias y frases muy conocidas', () => {
  predecibles([
    'aaaaaaaaaaaaaaaaaaaa', 'Abc123Abc123Abc123', 'gatogatogatogato', 'abababababababab', '1234567890123456', 'qwertyuiopasdfghjkl',
    'poiuytrewq987654321', '1qaz2wsx3edc4rfv', 'correct horse battery staple', 'Te quiero mucho mi amor 2026'
  ])
})

test('Datos de la persona: nombre, correo y teléfono no cuentan', () => {
  const propias = ['Ana Belén Cárdenas 88', 'abcardenas.ruiz!47#', '0984172650 mi casa', 'C@rdenas y Ruiz 4ever']
  predecibles(propias, ANA)
  // Las mismas sirven para otra persona: se descuentan los datos, no las palabras
  const otra = { nombre: 'Luis Sala', correo: 'luis@sirm.test', telefono: '0991234567' }
  for (const contrasena of propias) assert.equal(revisarContrasena(contrasena, otra), null, contrasena)
})

test('Una frase larga que menciona esas palabras se acepta', () => {
  for (const valida of ['Cenamos en Hermos cuatro veces', 'Ana toma cafe frente al mar de Manta', 'En 2019 aprendimos a nadar']) {
    assert.equal(revisarContrasena(valida, ANA), null, valida)
  }
})

test('Las contraseñas al azar de un gestor casi nunca se rechazan', () => {
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#%&*+-?'
  const alAzar = () => Array.from({ length: 16 }, () => letras[randomInt(letras.length)]).join('')
  const rechazadas = Array.from({ length: 2000 }, alAzar).filter((contrasena) => revisarContrasena(contrasena, ANA))
  assert.ok(rechazadas.length < 40, `${rechazadas.length} de 2000`) // menos del 2 %
})

test('Unicode: la misma letra escrita de dos formas da la misma contraseña (NFC)', async () => {
  const frase = 'el ñandú comió maíz'
  assert.notEqual(frase.normalize('NFD'), frase.normalize('NFC'))
  assert.equal(await compararContrasena(frase.normalize('NFD'), await cifrarContrasena(frase.normalize('NFC'))), true)
})

test('RF-59: la contraseña temporal cumple la regla y no se repite', () => {
  const temporales = Array.from({ length: 200 }, generarContrasenaTemporal)
  for (const contrasena of temporales) {
    assert.equal(contrasena.length, 16)
    assert.equal(revisarContrasena(contrasena), null, contrasena)
  }
  assert.equal(new Set(temporales).size, temporales.length)
})
