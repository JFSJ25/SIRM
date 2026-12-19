// Regla de las contraseñas nuevas (RF-01, RF-06), basada en NIST SP 800-63B-4: largas y sin obligar a
// mezclar tipos de caracteres. Es la misma que valida api-mobile (revisarContrasena). El tope es de
// 72 bytes porque bcrypt solo usa esos. Los patrones predecibles y los datos personales los revisa
// solo la API, que responde con su propio mensaje.
export const passwordRules: { text: string; test: (value: string) => boolean }[] = [
  {
    text: 'De 12 a 72 caracteres (las tildes y la ñ cuentan doble)',
    test: (value) => {
      const text = value.normalize('NFC');
      return [...text].length >= 12 && new TextEncoder().encode(text).length <= 72;
    },
  },
];

export const passwordHint =
  'Usa una frase de varias palabras, con espacios si quieres. Evita tu nombre, el del restaurante, los años y las repeticiones.';

export const isStrongPassword = (value: string): boolean =>
  passwordRules.every((rule) => rule.test(value));

export const weakPasswordMessage =
  'La contraseña debe tener de 12 a 72 caracteres. Prueba con una frase de varias palabras.';
