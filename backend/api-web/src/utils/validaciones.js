// Solo formato. Las reglas de negocio están en la base de datos.

export const esTexto = (valor) => typeof valor === 'string' && valor.trim() !== ''

export const esCorreo = (valor) => esTexto(valor) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())

// De 7 a 15 números; admite +, espacios y guiones: 0991234567, +593 99 123 4567
export const esTelefono = (valor) => esTexto(valor) && /^\+?(\d[\s-]?){6,14}\d$/.test(valor.trim())

// bcrypt solo usa los primeros 72 bytes de la contraseña
export const esContrasena = (valor) =>
  typeof valor === 'string' && valor.length >= 8 && Buffer.byteLength(valor) <= 72

// AAAA-MM-DD
export const esFecha = (valor) => esTexto(valor) && /^\d{4}-\d{2}-\d{2}$/.test(valor)

// HH:MM
export const esHora = (valor) => esTexto(valor) && /^([01]\d|2[0-3]):[0-5]\d$/.test(valor)

// Acepta 4 (cuerpo JSON) y "4" (parámetro de la URL)
export const esEntero = (valor) => ['number', 'string'].includes(typeof valor) && /^\d+$/.test(valor)
