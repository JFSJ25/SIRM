import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PasswordReset } from '../../../core/admin/admin.models';
import { PasswordNotice } from './password-notice';

const reset: PasswordReset = {
  usuario: { nombre: 'Ana Pérez', correo: 'ana@sirm.test', rol: 'cliente' },
  contrasena: 'Kp7#xWm4Tz9q',
  correo_enviado: true,
};

describe('PasswordNotice (RF-59)', () => {
  let fixture: ComponentFixture<PasswordNotice>;
  let page: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(PasswordNotice);
    page = fixture.nativeElement;
    fixture.componentRef.setInput('reset', reset);
    fixture.detectChanges();
  });

  afterEach(() => vi.unstubAllGlobals());

  async function copyWith(writeText: (text: string) => Promise<void>): Promise<string> {
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    (page.querySelector('.copy-button') as HTMLElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    return page.querySelector('.copy-message')?.textContent ?? '';
  }

  it('copies only the password', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await copyWith(writeText)).toContain('copiada');
    expect(writeText).toHaveBeenCalledWith('Kp7#xWm4Tz9q');

    // Con otra contraseña, el mensaje de la anterior ya no vale
    fixture.componentRef.setInput('reset', { ...reset, contrasena: 'Otra#Clave55' });
    fixture.detectChanges();
    expect(page.querySelector('.copy-message')?.textContent).toBe('');
  });

  it('explains what to do when the browser does not allow copying', async () => {
    expect(await copyWith(() => Promise.reject(new Error()))).toContain('No se pudo copiar');
  });

  it('asks to tell the password in person when the email failed', () => {
    fixture.componentRef.setInput('reset', { ...reset, correo_enviado: false });
    fixture.detectChanges();
    expect(page.textContent).toContain('No se pudo enviar el correo');
  });
});
