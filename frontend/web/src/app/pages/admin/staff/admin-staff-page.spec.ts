import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { enableDialogs } from '../../../shared/confirm-dialog/confirm-dialog.testing';
import { AdminStaffPage } from './admin-staff-page';

const account = { id: '3', nombre: 'Luis Salas', correo: 'luis@sirm.test', estado: 'activo' };

describe('AdminStaffPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AdminStaffPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminStaffPage);
    page = fixture.nativeElement;
    http.expectOne('/api/admin/personal').flush({ personal: [account] });
    fixture.detectChanges();
    enableDialogs();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  it('resets the password of a staff account after confirming (RF-59)', () => {
    click('.reset-button');
    click('.accept-button');
    http.expectOne({ method: 'PATCH', url: '/api/admin/usuarios/3/contrasena' }).flush({
      usuario: { nombre: 'Luis Salas', correo: 'luis@sirm.test', rol: 'personal' },
      contrasena: 'Kp7#xWm4Tz9q',
      correo_enviado: true,
    });
    fixture.detectChanges();
    const notice = page.querySelector('app-password-notice')?.textContent;
    expect(notice).toContain('Luis Salas');
    expect(notice).toContain('Kp7#xWm4Tz9q');
    expect(notice).not.toContain('Mi perfil'); // el personal no puede cambiarla
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    // Otra acción quita la contraseña de la pantalla
    click('.edit-button');
    expect(page.querySelector('app-password-notice')).toBeNull();
  });
});
