import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { enableDialogs } from '../../../shared/confirm-dialog/confirm-dialog.testing';
import { AdminCustomersPage } from './admin-customers-page';

const customer = {
  id: '7',
  nombre: 'Ana Pérez',
  telefono: '0991000001',
  estado: 'activo',
  correo: 'ana@sirm.test',
};

describe('AdminCustomersPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AdminCustomersPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminCustomersPage);
    page = fixture.nativeElement;
    http
      .expectOne((request) => request.url === '/api/personal/clientes')
      .flush({ clientes: [customer] });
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

  it('shows the email, the only unique field of a customer', () => {
    expect(page.querySelector('tbody')?.textContent).toContain('ana@sirm.test');
  });

  it('resets the password only after confirming and shows the new one (RF-59)', () => {
    click('.reset-button');
    expect(page.querySelector('dialog')?.textContent).toContain('Ana Pérez');
    http.expectNone('/api/admin/usuarios/7/contrasena');

    click('.accept-button');
    http.expectOne({ method: 'PATCH', url: '/api/admin/usuarios/7/contrasena' }).flush({
      usuario: { nombre: 'Ana Pérez', correo: 'ana@sirm.test', rol: 'cliente' },
      contrasena: 'Kp7#xWm4Tz9q',
      correo_enviado: true,
    });
    fixture.detectChanges();
    const notice = page.querySelector('app-password-notice')?.textContent;
    expect(notice).toContain('Kp7#xWm4Tz9q');
    expect(notice).toContain('La enviamos a ana@sirm.test');
    expect(notice).toContain('Mi perfil');
    // El aviso está arriba: la página sube para que se vea
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('shows the error when the account cannot be reset (RF-59)', () => {
    click('.reset-button');
    click('.accept-button');
    http
      .expectOne('/api/admin/usuarios/7/contrasena')
      .flush({ mensaje: 'Cuenta no encontrada' }, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Cuenta no encontrada');
  });
});
