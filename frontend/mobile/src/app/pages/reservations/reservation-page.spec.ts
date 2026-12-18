import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { apiUrl } from '../../core/api';
import { AuthService } from '../../core/auth/auth.service';
import { AuthUser } from '../../core/auth/auth.models';
import { ReservationSearchService } from './reservation-search.service';
import { ReservationPage } from './reservation-page';

const tomorrow = dateFromToday(1);

describe('ReservationPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<ReservationPage>;
  let page: HTMLElement;

  beforeEach(() => {
    sessionStorage.clear();
    const user: AuthUser = {
      id: '15',
      nombre: 'Ana Pérez',
      correo: 'cliente01@sirm.test',
      telefono: '0991234567',
      rol: 'cliente',
      estado: 'activo',
    };
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { user: signal(user) } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    open();
  });

  function open(): void {
    fixture = TestBed.createComponent(ReservationPage);
    fixture.detectChanges();
    page = fixture.nativeElement;
  }

  afterEach(() => http.verify());

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  // Los controles de Ionic avisan con sus propios eventos
  function changePeople(value: number): void {
    const field = page.querySelector('#personas') as HTMLIonInputElement;
    field.value = value;
    field.dispatchEvent(new CustomEvent('ionChange'));
    fixture.detectChanges();
  }

  function chooseZone(zone: string): void {
    const segment = page.querySelector('ion-segment') as HTMLIonSegmentElement;
    segment.dispatchEvent(new CustomEvent('ionChange', { detail: { value: zone } }));
    fixture.detectChanges();
  }

  function search(response: object, options = {}): string {
    click('.search-button');
    return answer(response, options);
  }

  function answer(response: object, options = {}): string {
    const request = http.expectOne((req) => req.url === `${apiUrl}/disponibilidad`);
    request.flush(response, options);
    fixture.detectChanges();
    return request.request.urlWithParams;
  }

  const times = () =>
    Array.from(page.querySelectorAll('.time-option')).map((button) => button.textContent?.trim());

  it('asks for the times of today without a zone, and shows them', () => {
    const url = search({ horarios: [{ hora: '19:30' }, { hora: '20:00' }], otra_zona: null });

    expect(url).toBe(`${apiUrl}/disponibilidad?fecha=${dateFromToday(0)}&personas=2`);
    expect(times()).toEqual(['19:30', '20:00']);
  });

  it('invites to see the menu, with a photo, below the search', () => {
    const teaser = page.querySelector<HTMLAnchorElement>('a.menu-teaser');
    expect(teaser?.getAttribute('href')).toBe('/menu');
    expect(teaser?.querySelector('img')?.getAttribute('src')).toBe('fotos/costilla-hermos.webp');
    expect(teaser?.textContent).toContain('Mira el menú');
  });

  it('links to the menu, the events and where we are from the icons of the top bar', () => {
    const icons = [...page.querySelectorAll('ion-header ion-button')];
    // Solo tienen icono: el nombre lo da aria-label, que Ionic pasa a su botón interno
    const inner = icons.map((icon) => icon.shadowRoot?.querySelector('.button-native'));
    expect(inner.map((button) => button?.getAttribute('aria-label'))).toEqual([
      'Ver el menú',
      'Ver los eventos',
      'Dónde estamos y cómo contactarnos',
    ]);
  });

  it('greets the customer by the first name, to show the session is open', () => {
    expect(page.querySelector('.hello')?.textContent?.trim()).toBe('Hola, Ana');
  });

  it('names the party in the title and asks for the day chosen with its button', () => {
    expect(page.querySelector('h1')?.textContent).toContain('Mesa para ti y tu pareja');
    // Desde 5 el título ya no dice el número; el número queda en el campo entre − y +
    changePeople(6);
    expect(page.querySelector('h1')?.textContent).toContain('Mesa para ti y tu familia');
    expect(String((page.querySelector('#personas') as HTMLInputElement).value)).toBe('6');
    changePeople(4);
    expect(page.querySelector('h1')?.textContent).toContain(
      'Mesa para ti, tu pareja, tu amigo y tu ex',
    );
    // Un puesto por persona en el dibujo de la mesa
    expect(page.querySelectorAll('app-table-mark .seat')).toHaveLength(4);

    const days = page.querySelectorAll<HTMLButtonElement>('.days button');
    expect(days).toHaveLength(7);
    days[2].click();
    fixture.detectChanges();
    expect(days[2].getAttribute('aria-pressed')).toBe('true');

    expect(search({ horarios: [], otra_zona: null, mensaje: 'No hay horarios' })).toBe(
      `${apiUrl}/disponibilidad?fecha=${dateFromToday(2)}&personas=4`,
    );
  });

  it('keeps the search and the times when going back to choose another time', () => {
    changePeople(4);
    chooseZone('Terraza');
    search({ horarios: [{ hora: '19:00' }, { hora: '20:00' }], otra_zona: null });
    click('.time-option');
    click('.back-button');

    // Vuelve a consultar con lo mismo y muestra la mesa y las horas otra vez
    expect(answer({ horarios: [{ hora: '19:00' }, { hora: '20:00' }], otra_zona: null })).toBe(
      `${apiUrl}/disponibilidad?fecha=${dateFromToday(0)}&personas=4&zona=Terraza`,
    );
    expect(page.querySelector('h1')?.textContent).toContain(
      'Mesa para ti, tu pareja, tu amigo y tu ex',
    );
    expect(page.querySelectorAll('app-table-mark .seat')).toHaveLength(4);
    expect(times()).toEqual(['19:00', '20:00']);
  });

  it('starts with the search kept from before and looks for times right away', () => {
    fixture.destroy();
    TestBed.inject(ReservationSearchService).save({
      date: tomorrow,
      partySize: 6,
      zone: 'Terraza',
    });
    open();

    expect(answer({ horarios: [{ hora: '13:00' }], otra_zona: null })).toBe(
      `${apiUrl}/disponibilidad?fecha=${tomorrow}&personas=6&zona=Terraza`,
    );
  });

  it('creates the reservation in 3 steps and shows what the API saved (RNF-11)', () => {
    // Paso 1: buscar
    changePeople(4);
    search({ horarios: [{ hora: '19:00' }], otra_zona: null });
    // Paso 2: elegir la hora
    click('.time-option');
    // Paso 3: confirmar
    click('.confirm-button');

    const request = http.expectOne(`${apiUrl}/reservas`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      fecha: dateFromToday(0),
      hora: '19:00',
      personas: 4,
      observaciones: '',
    });
    request.flush({
      reserva: {
        codigo: 'RES-20270120-0021',
        fecha: dateFromToday(0),
        hora: '19:00',
        hora_fin: '20:30',
        personas: 4,
        mesa: 2,
        zona: 'Interior',
        zona_preferida_id: null,
        estado: 'confirmada',
        observaciones: null,
      },
    });
    fixture.detectChanges();

    expect(page.querySelector('.confirmation')?.textContent).toContain('RES-20270120-0021');
    // La siguiente reserva empieza de cero
    expect(TestBed.inject(ReservationSearchService).criteria()).toBeNull();
  });

  // RF-11: la zona cambia solo si el cliente elige una de las horas de la otra zona
  it('suggests the other zone without changing the one asked for', () => {
    chooseZone('Interior');
    search({
      mensaje: 'No hay horarios disponibles',
      horarios: [],
      otra_zona: { zona: 'Terraza', horarios: [{ hora: '18:00' }] },
    });

    expect(page.textContent).toContain('No hay horarios disponibles');
    expect(page.textContent).toContain('En Terraza sí hay horarios');

    click('.time-option');
    expect(page.querySelector('.chosen-slot')?.textContent).toContain('Terraza');
  });

  it('stops the + button at 10 people, the most for a table (RN-10)', () => {
    changePeople(9);
    const more = page.querySelector<HTMLIonButtonElement>('.stepper ion-button:last-child')!;
    expect(more.disabled).toBe(false);
    more.click();
    fixture.detectChanges();
    expect(String((page.querySelector('#personas') as HTMLInputElement).value)).toBe('10');
    expect(more.disabled).toBe(true);
    // Aunque se pulse otra vez, no pasa de 10
    more.click();
    fixture.detectChanges();
    expect(String((page.querySelector('#personas') as HTMLInputElement).value)).toBe('10');
  });

  it('shows the message of the API when the party is too big (RF-13)', () => {
    changePeople(11);
    search(
      { mensaje: 'El máximo es de 10 personas por reserva.' },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('El máximo es de 10');
  });
});

function dateFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
