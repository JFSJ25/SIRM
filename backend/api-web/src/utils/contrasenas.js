// Todo lo que se hace con una contraseña: revisarla, guardarla con hash y compararla.
// Referencia: ISO/IEC 27001:2022, controles 5.17, 8.5 y 8.24 (docs/trazabilidad_iso9126.md).
import { randomInt } from 'node:crypto'
import bcrypt from 'bcrypt'
import { esBloqueada } from './contrasenas-bloqueadas.js'

// bcrypt solo usa los primeros 72 bytes e ignora el resto. Se cuentan bytes y no caracteres:
// en UTF-8 una ñ o una tilde ocupa 2 y un emoji, 4.
const MAXIMO_BYTES = 72
const superaMaximo = (valor) => Buffer.byteLength(valor, 'utf8') > MAXIMO_BYTES

export const MENSAJE_CONTRASENA =
  'La contraseña debe tener de 8 a 72 caracteres, con mayúscula, minúscula, número y símbolo'
export const MENSAJE_LARGA =
  'La contraseña es demasiado larga: el máximo es 72 caracteres, y las tildes, la ñ y los emojis cuentan como más de uno'
export const MENSAJE_BLOQUEADA =
  'Esa contraseña es muy común o usa el nombre del restaurante o del sistema. Elige otra más difícil de adivinar'

const esFuerte = (valor) =>
  valor.length >= 8 &&
  /\p{Lu}/u.test(valor) &&
  /\p{Ll}/u.test(valor) &&
  /\d/.test(valor) &&
  /[^\p{L}\d\s]/u.test(valor)

// Para una contraseña nueva: devuelve el mensaje del problema, o null si es válida
export const revisarContrasena = (valor) => {
  if (typeof valor !== 'string') return MENSAJE_CONTRASENA
  if (superaMaximo(valor)) return MENSAJE_LARGA
  if (!esFuerte(valor)) return MENSAJE_CONTRASENA
  if (esBloqueada(valor)) return MENSAJE_BLOQUEADA
  return null
}

export const cifrarContrasena = (valor) => bcrypt.hash(valor, 10)

// Sin revisar el máximo, una contraseña de 72 bytes seguida de cualquier texto también coincidiría
export const compararContrasena = async (valor, hash) => !superaMaximo(valor) && bcrypt.compare(valor, hash)

// Sin los caracteres que se confunden al dictarlos: 0 y O; 1, l e I
const CARACTERES = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789*#+-?'

// RF-59: 12 caracteres al azar; repite hasta que salga una que cumpla la regla
export const generarContrasenaTemporal = () => {
  let contrasena
  do {
    contrasena = Array.from({ length: 12 }, () => CARACTERES[randomInt(CARACTERES.length)]).join('')
  } while (revisarContrasena(contrasena))
  return contrasena
}
