import { TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';
import { isStrongPassword } from '../password-rules';
import { PasswordInput } from './password-input';

describe('isStrongPassword', () => {
  it('accepts the same passwords as api-mobile', () => {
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

    fixture.componentRef.setInput('value', 'clave');
    fixture.detectChanges();
    expect(met()).toBe(1); // solo la minúscula

    fixture.componentRef.setInput('value', 'Clave2026*');
    fixture.detectChanges();
    expect(met()).toBe(5);
  });
});
