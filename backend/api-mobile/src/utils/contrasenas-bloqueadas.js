// Lista de bloqueo: contraseñas que cumplen la regla fuerte, pero que cualquiera probaría primero.
// Referencia: ISO/IEC 27001:2022, control 5.17 (información de autenticación).

// Organización (Hermos Restobar), sistema (SIRM) y dominios (sirm.test, ec.sirm.app), con cualquier
// año o número: Sirm2026*, 2025Hermos#, HermosRestobar1*
const SOLO_CONTEXTO = /^(?:hermos|restobar|sirm|test|ec|app|\d)+$/

// Las más comunes, en minúsculas y sin los números ni símbolos de los extremos
const COMUNES = new Set([
  'password', 'passw', 'pass', 'contrasena', 'contrasenia', 'clave', 'miclave', 'secreto', 'secret',
  'admin', 'administrador', 'administrator', 'root', 'usuario', 'user', 'cliente', 'personal', 'invitado', 'guest',
  'bienvenido', 'bienvenida', 'welcome', 'hola', 'hello', 'holamundo', 'login', 'ingresar', 'acceso', 'letmein',
  'changeme', 'cambiame', 'temporal', 'default', 'prueba', 'demo',
  'qwerty', 'qwertyuiop', 'asdf', 'asdfgh', 'asdfghjkl', 'zxcvbn', 'zxcvbnm', 'qazwsx', '1qaz2wsx', 'q1w2e3r4',
  'abc', 'abcd', 'abcdef', 'abcdefgh', 'a123456', 'a12345678', 'aa123456', 'aa12345678',
  'iloveyou', 'teamo', 'tequiero', 'princess', 'princesa', 'dragon', 'monkey', 'sunshine', 'football', 'futbol',
  'superman', 'batman', 'master', 'shadow', 'michael', 'jesus', 'dios', 'familia', 'amor',
  'ecuador', 'quito', 'guayaquil', 'restaurante', 'reserva', 'reservas', 'mesa',
  'verano', 'invierno', 'primavera', 'otono', 'summer', 'winter', 'spring', 'autumn'
])

const CAMBIOS = { '@': 'a', $: 's', 0: 'o', 1: 'i', 3: 'e' }

export const esBloqueada = (contrasena) => {
  // Sin mayúsculas ni tildes: Contraseña -> contrasena
  const texto = contrasena.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const soloAlfanumerico = (valor) => valor.replace(/[^a-z0-9]/g, '')

  const completa = soloAlfanumerico(texto)
  // Sin números ni símbolos en los extremos, y con los cambios típicos deshechos: P@ssw0rd2026! -> password
  const palabra = soloAlfanumerico(
    texto.replace(/^[^a-z@$]+/, '').replace(/[^a-z]+$/, '').replace(/[@$013]/g, (signo) => CAMBIOS[signo])
  )
  return [completa, palabra].some((valor) => SOLO_CONTEXTO.test(valor) || COMUNES.has(valor))
}
