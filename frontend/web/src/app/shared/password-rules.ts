// Contraseña fuerte. Es la misma regla que valida api-web (esContrasena).
// El tope es de 72 bytes porque bcrypt solo usa esos.
export const passwordRules: { text: string; test: (value: string) => boolean }[] = [
  {
    text: 'De 8 a 72 caracteres',
    test: (value) => value.length >= 8 && new TextEncoder().encode(value).length <= 72,
  },
  { text: 'Una letra mayúscula', test: (value) => /\p{Lu}/u.test(value) },
  { text: 'Una letra minúscula', test: (value) => /\p{Ll}/u.test(value) },
  { text: 'Un número', test: (value) => /\d/.test(value) },
  { text: 'Un símbolo, como * . ! o #', test: (value) => /[^\p{L}\d\s]/u.test(value) },
];

export const isStrongPassword = (value: string): boolean =>
  passwordRules.every((rule) => rule.test(value));

export const weakPasswordMessage = 'La contraseña no cumple todos los requisitos.';
