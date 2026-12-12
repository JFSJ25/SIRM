import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TableGridPage } from './table-grid-page';

const free = {
  mesa: 1,
  capacidad: 2,
  zona: 'Interior',
  bloqueada: false,
  codigo: null,
  nombre_contacto: null,
  personas: null,
  estado: null,
};
const reserved = {
  codigo: 'RES-1',
  nombre_contacto: 'Ana Pérez',
  personas: 2,
  estado: 'confirmada',
};

describe('TableGridPage', () => {
  it('joins the slots of the same reservation and marks the blocked ones (RF-41)', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(TableGridPage);
    const page: HTMLElement = fixture.nativeElement;
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url === '/api/personal/cuadricula')
      .flush({
        cuadricula: [
          { ...free, hora: '12:00' },
          { ...free, ...reserved, hora: '12:30' },
          { ...free, ...reserved, hora: '13:00' },
          { ...free, hora: '13:30', bloqueada: true },
        ],
      });
    fixture.detectChanges();

    expect(page.querySelectorAll('thead th')).toHaveLength(5);
    const cells = [...page.querySelectorAll<HTMLTableCellElement>('tbody td')];
    expect(cells.map((cell) => cell.colSpan)).toEqual([1, 2, 1]);
    expect(cells[1].textContent).toContain('Ana Pérez');
    expect(cells[2].textContent).toContain('Bloqueada');
  });
});
