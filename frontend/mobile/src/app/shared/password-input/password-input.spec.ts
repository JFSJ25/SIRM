import { TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';
import { isStrongPassword } from '../password-rules';
import { PasswordInput } from './password-input';

describe('isStrongPassword', () => {
  it('accepts long passwords without requiring a mix of characters, like api-mobile', () => {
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
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIonicAngular()] }));

  it('shows and hides what is written with the eye button', () => {
    const fixture = TestBed.createComponent(PasswordInput);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const field = element.querySelector('ion-input') as HTMLIonInputElement;
    const button = element.querySelector('ion-button') as HTMLIonButtonElement;

    expect(field.type).toBe('password');
    expect(button.getAttribute('aria-label')).toBe('Mostrar contraseña');

    button.click();
    fixture.detectChanges();
    expect(field.type).toBe('text');
    expect(button.getAttribute('aria-label')).toBe('Ocultar contraseña');
  });

  it('marks each rule as the password is written', () => {
    const fixture = TestBed.createComponent(PasswordInput);
    fixture.componentRef.setInput('showRules', true);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const met = () => element.querySelectorAll('.rules li.met').length;

    expect(met()).toBe(0);

    fixture.componentRef.setInput('value', 'gato azul come');
    fixture.detectChanges();
    expect(met()).toBe(0); // 14 caracteres

    fixture.componentRef.setInput('value', 'gato azul comen');
    fixture.detectChanges();
    expect(met()).toBe(1);
    expect(element.querySelector('.hint')?.textContent).toContain('una frase de varias palabras');
  });

  it('tells the password manager whether the password is new', () => {
    const fixture = TestBed.createComponent(PasswordInput);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('ion-input') as HTMLIonInputElement;
    expect(field.autocomplete).toBe('current-password');

    fixture.componentRef.setInput('autocomplete', 'new-password');
    fixture.detectChanges();
    expect(field.autocomplete).toBe('new-password');
  });
});
