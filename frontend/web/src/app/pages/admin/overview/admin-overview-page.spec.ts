import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminOverviewPage } from './admin-overview-page';

describe('AdminOverviewPage', () => {
  function render(relocations: object[]): HTMLElement {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AdminOverviewPage);
    http.expectOne('/api/personal/resumen-dia').flush({ resumen: {} });
    http.expectOne((request) => request.url === '/api/personal/reservas').flush({ reservas: [] });
    http.expectOne('/api/personal/reservas-por-reubicar').flush({ reservas: relocations });
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('links to the reservations on tables out of service (RF-60)', () => {
    const alert = render([{}, {}]).querySelector('.relocation-alert');
    expect(alert?.textContent).toContain('2 reservas están en mesas que no se van a usar');
    expect(alert?.querySelector('a')?.getAttribute('href')).toBe('/personal');
  });

  it('shows no warning when every table is in service', () => {
    expect(render([]).querySelector('.relocation-alert')).toBeNull();
  });
});
