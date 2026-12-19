import { TestBed } from '@angular/core/testing';
import { isStrongPassword } from '../password-rules';
import { PasswordInput } from './password-input';

describe('isStrongPassword', () => {
  it('accepts long passwords without requiring a mix of characters, like api-web', () => {
    expect(isStrongPassword('mesa azul junto al rio')).toBe(true);
    expect(isStrongPassword('gato azul comen')).toBe(true); // 15
  });

  it('rejects a password shorter than 15 characters, even a complex one', () => {
    expect(isStrongPassword('gato azul come')).toBe(false); // 14
    expect(isStrongPassword('Clave2026*')).toBe(false);
  });

  it('counts 72 UTF-8 bytes, not characters', () => {
    expect(isStrongPassword('x'.repeat(72))).toBe(true);
    expect(isStrongPassword('x'.repeat(73))).toBe(false);
    expect(isStrongPassword('ñ'.repeat(36))).toBe(true);
    expect(isStrongPassword(`x${'ñ'.repeat(36)}`)).toBe(false);
  });
});

describe('PasswordInput', () => {
  const create = (showRules: boolean) => {
    const fixture = TestBed.createComponent(PasswordInput);
    fixture.componentRef.setInput('inputId', 'contrasena');
    fixture.componentRef.setInput('name', 'contrasena');
    fixture.componentRef.setInput('showRules', showRules);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const field = element.querySelector('input') as HTMLInputElement;
    const button = element.querySelector('button') as HTMLButtonElement;
    return { fixture, element, field, button };
  };

  it('shows and hides the password with the eye button', () => {
    const { fixture, field, button } = create(false);
    expect(field.type).toBe('password');
    expect(button.getAttribute('aria-label')).toBe('Mostrar contraseña');

    button.click();
    fixture.detectChanges();
    expect(field.type).toBe('text');
    expect(button.getAttribute('aria-label')).toBe('Ocultar contraseña');

    button.click();
    fixture.detectChanges();
    expect(field.type).toBe('password');
  });

  // Con maxlength, el navegador recortaría en silencio una contraseña pegada
  it('does not cut a long password', () => {
    expect(create(false).field.hasAttribute('maxlength')).toBe(false);
  });

  it('marks the rules the password meets while typing', () => {
    const { fixture, element, field } = create(true);
    field.value = 'mesa azul junto al rio';
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // Sin el ícono: solo el texto del requisito y su estado para el lector de pantalla
    const met = [...element.querySelectorAll('.rules li.met')].map((rule) =>
      [...rule.childNodes]
        .filter((node) => !(node as Element).classList?.contains('material-symbol'))
        .map((node) => node.textContent)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    );
    expect(met).toEqual(['De 15 a 72 caracteres (las tildes y la ñ cuentan doble) (cumplido)']);
    expect(element.querySelector('.hint')?.textContent).toContain('una frase de varias palabras');
    expect(field.getAttribute('aria-describedby')).toBe('contrasena-reglas');
  });
});
