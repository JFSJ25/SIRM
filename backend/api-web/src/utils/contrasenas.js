// Todo lo que se hace con una contraseña: revisarla, guardarla con hash y compararla.
// Referencias: ISO/IEC 27001 y 27002:2022 (5.17, 8.5 y 8.24) y NIST SP 800-63B-4, sección 3.1.1.2.
// La evidencia está en docs/trazabilidad_iso9126.md.
import { randomInt } from 'node:crypto'
import bcrypt from 'bcrypt'
import { esPredecible } from './contrasenas-bloqueadas.js'

// Decisión del equipo: 12 caracteres, por comodidad en el teléfono. NIST pide 15 cuando la contraseña es
// el único factor; la desviación está justificada en la matriz. Sin obligar a mezclar tipos de caracteres
const MINIMO_CARACTERES = 12
// bcrypt solo usa los primeros 72 bytes e ignora el resto. Se cuentan bytes y no caracteres:
// en UTF-8 una ñ o una tilde ocupa 2 y un emoji, 4.
const MAXIMO_BYTES = 72

export const MENSAJE_CORTA =
  'La contraseña debe tener al menos 12 caracteres. Prueba con una frase de varias palabras'
export const MENSAJE_LARGA =
  'La contraseña es demasiado larga: el máximo es 72 caracteres, y las tildes, la ñ y los emojis cuentan como más de uno'
export const MENSAJE_PREDECIBLE =
  'Esa contraseña es fácil de adivinar: es muy conocida, o le faltan caracteres sin contar tus datos, el nombre del restaurante, los años, las secuencias y las repeticiones. Prueba con una frase de varias palabras'

// Una misma letra con tilde puede llegar escrita de dos formas según el teclado; NFC las deja iguales
const normalizar = (valor) => valor.normalize('NFC')
const superaMaximo = (valor) => Buffer.byteLength(normalizar(valor), 'utf8') > MAXIMO_BYTES

// Para una contraseña nueva: devuelve el mensaje del problema, o null si es válida.
// persona lleva nombre, correo y telefono, para que no los use como contraseña
export const revisarContrasena = (valor, persona = {}) => {
  if (typeof valor !== 'string') return MENSAJE_CORTA
  if (superaMaximo(valor)) return MENSAJE_LARGA
  if ([...normalizar(valor)].length < MINIMO_CARACTERES) return MENSAJE_CORTA
  if (esPredecible(valor, persona, MINIMO_CARACTERES)) return MENSAJE_PREDECIBLE
  return null
}

export const cifrarContrasena = (valor) => bcrypt.hash(normalizar(valor), 10)

// Sin revisar el máximo, una contraseña de 72 bytes seguida de cualquier texto también coincidiría
export const compararContrasena = async (valor, hash) =>
  !superaMaximo(valor) && bcrypt.compare(normalizar(valor), hash)

// Sin los caracteres que se confunden al dictarlos: 0 y O; 1, l e I
const CARACTERES = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789*#+-?'

// RF-59: 16 caracteres al azar; repite hasta que salga una que cumpla la regla
export const generarContrasenaTemporal = () => {
  let contrasena
  do {
    contrasena = Array.from({ length: 16 }, () => CARACTERES[randomInt(CARACTERES.length)]).join('')
  } while (revisarContrasena(contrasena))
  return contrasena
}
