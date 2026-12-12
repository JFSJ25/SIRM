import jwt from 'jsonwebtoken'

// Token del enlace del recordatorio (RF-29). Vence a la hora de la reserva.
// No lleva "id", que es lo que busca autenticar.js: por eso no sirve para iniciar sesión.
export const crearTokenRecordatorio = ({ codigo, cliente, vence }) =>
  jwt.sign({ codigo, cliente, exp: vence }, process.env.JWT_SECRETO)

// Devuelve null si el token venció, no es válido o es de una sesión (que no lleva "codigo")
export const leerTokenRecordatorio = (token) => {
  try {
    const { codigo, cliente } = jwt.verify(token, process.env.JWT_SECRETO)
    return codigo && cliente ? { codigo, cliente } : null
  } catch {
    return null
  }
}
