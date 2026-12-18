import { TestBed } from '@angular/core/testing';
import { isStrongPassword } from '../password-rules';
import { PasswordInput } from './password-input';

describe('isStrongPassword', () => {
  it('accepts the same passwords as api-web', () => {
    expect(isStrongPassword('Clave2026*')).toBe(true);
    expect(isStrongPassword('Ñandú 2026!')).toBe(true);
  });

  it('rejects a password missing any rule', () => {
    for (const weak of ['Clave2026', 'clave2026*', 'CLAVE2026*', 'ClaveSirm*', 'Cl2026*']) {
      expect(isStrongPassword(weak)).toBe(false);
    }
  });

  it('counts 72 UTF-8 bytes, not characters', () => {
    expect(isStrongPassword(`Aa1*${'x'.repeat(68)}`)).toBe(true);
    expect(isStrongPassword(`Aa1*${'x'.repeat(69)}`)).toBe(false);
    expect(isStrongPassword(`Aa1*${'ñ'.repeat(34)}`)).toBe(true);
    expect(isStrongPassword(`Aa1*x${'ñ'.repeat(34)}`)).toBe(false);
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
    field.value = 'clave2026';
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
    expect(met).toEqual([
      'De 8 a 72 caracteres (las tildes y la ñ cuentan doble) (cumplido)',
      'Una letra minúscula (cumplido)',
      'Un número (cumplido)',
    ]);
    expect(field.getAttribute('aria-describedby')).toBe('contrasena-reglas');
  });
});
