// Solo formato. Las reglas de negocio están en la base de datos.
// Las mismas reglas y mensajes que la API web, para que la app y la web rechacen lo mismo.

export const esTexto = (valor) => typeof valor === 'string' && valor.trim() !== ''

export const esCorreo = (valor) => esTexto(valor) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())

// De 7 a 15 números; admite +, espacios y guiones: 0991234567, +593 99 123 4567
export const esTelefono = (valor) => esTexto(valor) && /^\+?(\d[\s-]?){6,14}\d$/.test(valor.trim())

// Contraseña fuerte (RF-01, RF-06): de 8 a 72 caracteres, con mayúscula, minúscula, número y símbolo.
// El tope es de 72 bytes porque bcrypt solo usa esos.
export const MENSAJE_CONTRASENA =
  'La contraseña debe tener de 8 a 72 caracteres, con mayúscula, minúscula, número y símbolo'

export const esContrasena = (valor) =>
  typeof valor === 'string' &&
  valor.length >= 8 &&
  Buffer.byteLength(valor) <= 72 &&
  /\p{Lu}/u.test(valor) &&
  /\p{Ll}/u.test(valor) &&
  /\d/.test(valor) &&
  /[^\p{L}\d\s]/u.test(valor)

// AAAA-MM-DD
export const esFecha = (valor) => esTexto(valor) && /^\d{4}-\d{2}-\d{2}$/.test(valor)

// HH:MM
export const esHora = (valor) => esTexto(valor) && /^([01]\d|2[0-3]):[0-5]\d$/.test(valor)

// Acepta 4 (cuerpo JSON) y "4" (parámetro de la URL)
export const esEntero = (valor) => ['number', 'string'].includes(typeof valor) && /^\d+$/.test(valor)
