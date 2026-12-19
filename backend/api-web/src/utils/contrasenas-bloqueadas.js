// Contraseñas fáciles de adivinar (ISO/IEC 27002:2022, 5.17; NIST SP 800-63B-4, 3.1.1.2).
// La idea: se quitan las partes predecibles y lo que queda debe seguir teniendo el mínimo de caracteres.
// Así "Sirm2026/*/*/*/*/*" se rechaza, pero una frase larga que menciona a Hermos se acepta.

// Sistema, restaurante, dominios y palabras de credenciales. Los más largos, primero
const PALABRAS = [
  'ec.sirm.app', 'sirm.test', 'sirm', 'restaurante', 'restobar', 'hermos', 'contrasena', 'password', 'clave', 'admin'
]

// Filas del teclado, abecedario y números; también se buscan al revés
const FILAS = ['abcdefghijklmnopqrstuvwxyz', '01234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1qaz2wsx3edc4rfv5tgb']
const SECUENCIAS = [...FILAS, ...FILAS.map((fila) => [...fila].reverse().join(''))]

// Frases muy conocidas que tienen el largo suficiente: se comparan completas, sin espacios ni números al final
const CONOCIDAS = new Set([
  'correcthorsebatterystaple', 'thequickbrownfox', 'thequickbrownfoxjumpsoverthelazydog', 'iloveyouforever',
  'tequieromuchomiamor', 'tequieromuchisimo', 'holaquetalcomoestas', 'enunlugardelamancha', 'republicadelecuador',
  'barcelonasportingclub', 'ligadeportivauniversitaria', 'nomeacuerdodemicontrasena', 'quetengasunbuendia'
])

// Sin mayúsculas ni tildes: Contraseña -> contrasena
const simplificar = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

// Cambios típicos de letras: S1rm -> sirm, P@$$w0rd -> password
const CAMBIOS = { '@': 'a', $: 's', 0: 'o', 1: 'i', 3: 'e' }
const deshacerCambios = (texto) => texto.replace(/[@$013]/g, (signo) => CAMBIOS[signo])

// Partes del nombre y del correo de 3 letras o más
const palabrasDe = ({ nombre, correo }) =>
  simplificar(`${nombre ?? ''} ${(correo ?? '').split('@')[0]}`).split(/[^a-z]+/).filter((parte) => parte.length >= 3)

const quitarPalabras = (texto, palabras) => {
  let queda = texto
  for (const palabra of palabras) {
    let inicio = deshacerCambios(queda).indexOf(palabra)
    while (inicio >= 0) {
      queda = queda.slice(0, inicio) + queda.slice(inicio + palabra.length)
      inicio = deshacerCambios(queda).indexOf(palabra)
    }
  }
  return queda
}

// Quita cada tramo de 4 o más caracteres seguidos de una secuencia
const quitarSecuencias = (texto) => {
  let queda = ''
  let i = 0
  while (i < texto.length) {
    let largo = 0
    while (i + largo < texto.length && SECUENCIAS.some((fila) => fila.includes(texto.slice(i, i + largo + 1)))) largo += 1
    if (largo < 4) {
      queda += texto[i]
      i += 1
    } else {
      i += largo
    }
  }
  return queda
}

// Una repetición cuenta una sola vez: /*/*/* -> /*   gatogato -> gato   !!!! -> !
const quitarRepeticiones = (texto) => texto
  .replace(/(.{2,3}?)\1{2,}/g, '$1')
  .replace(/(.{4,}?)\1+/g, '$1')
  .replace(/(.)\1{2,}/g, '$1')

export const esPredecible = (contrasena, persona, minimo) => {
  const texto = simplificar(contrasena)
  if (CONOCIDAS.has(texto.replace(/[^a-z]/g, ''))) return true

  // Los últimos 9 números del teléfono, para que dé igual escribir 099... o +593 99...
  const telefono = (persona.telefono ?? '').replace(/\D/g, '').slice(-9)
  let queda = quitarPalabras(texto, [...PALABRAS, ...palabrasDe(persona)])
  if (telefono.length >= 7) queda = queda.replaceAll(telefono, '')
  queda = queda.replace(/(19|20)\d\d/g, '') // años
  queda = quitarRepeticiones(quitarSecuencias(queda))
  return [...queda].length < minimo
}
