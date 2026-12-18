import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { ReservationSearchService } from '../reservations/reservation-search.service';
import { todayInputValue } from '../../shared/format';
import { HomePage } from './home-page';

describe('HomePage', () => {
  beforeEach(() => sessionStorage.clear());

  it('lays one seat per person and keeps the choice for the reservation page', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const click = (selector: string) => {
      (page.querySelector(selector) as HTMLElement).click();
      fixture.detectChanges();
    };

    // El título habla en tono cercano; el número exacto se ve junto a los botones
    expect(page.querySelector('h1')?.textContent).toBe('Mesa para ti, tu pareja, tu amigo y tu ex');
    click('[aria-label="Una persona menos"]');
    click('[aria-label="Una persona menos"]');
    click('[aria-label="Una persona menos"]');
    expect(page.querySelector('h1')?.textContent).toBe('Mesa para ti');
    expect(page.querySelector('.stepper [aria-live]')?.textContent).toContain('1 persona');
    click('[aria-label="Una persona más"]');
    expect(page.querySelector('h1')?.textContent).toBe('Mesa para ti y tu pareja');
    click('[aria-label="Una persona más"]');
    expect(page.querySelector('h1')?.textContent).toBe('Mesa para ti, tu pareja y tu amigo');
    click('[aria-label="Una persona más"]');
    click('[aria-label="Una persona más"]');
    // Desde 5 el título ya no dice el número; lo dice el texto junto a los botones
    expect(page.querySelector('h1')?.textContent).toBe('Mesa para ti y tu familia');
    expect(page.querySelector('.stepper [aria-live]')?.textContent).toContain('5 personas');
    expect(page.querySelectorAll('.hero-table .seat')).toHaveLength(5);

    // Al cliente se le habla de "ambiente"
    expect(page.querySelector('#zona-titulo')?.textContent).toBe('Elige tu ambiente');

    // Se guarda con cada cambio, sin pulsar "Ver horarios": sirve si va a "Ingresar"
    click('#zona-terraza');
    const search = TestBed.inject(ReservationSearchService);
    expect(search.criteria()).toEqual({ partySize: 5, date: todayInputValue(), zone: 'Terraza' });

    click('[type="submit"]');
    expect(navigate).toHaveBeenCalledWith(['/reservar']);
  });

  it('puts the search first and lets the zone cards choose the zone', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    // El buscador va antes que el carrusel de platos
    expect(page.firstElementChild?.classList).toContain('hero');
    expect(page.querySelector('.kicker')?.textContent).toBe('Reserva tu mesa');
    expect(page.querySelector('#personas-titulo')?.textContent).toBe('¿Cuántos son?');
    // Sin sesión se avisa que habrá que ingresar
    expect(page.querySelector('.next')?.textContent).toContain('Paso 1 de 3');
    expect(page.querySelector('.next')?.textContent).toContain('Te pediremos ingresar');

    const terrace = [...page.querySelectorAll<HTMLButtonElement>('.pick')].find((button) =>
      button.textContent?.includes('Terraza'),
    )!;
    terrace.click();
    fixture.detectChanges();
    expect((page.querySelector('#zona-terraza') as HTMLInputElement).checked).toBe(true);
    expect(terrace.getAttribute('aria-pressed')).toBe('true');
    expect(TestBed.inject(ReservationSearchService).criteria()?.zone).toBe('Terraza');
  });

  it('starts with the last search, even after reloading the page', () => {
    sessionStorage.setItem(
      'sirm.reservation-search',
      JSON.stringify({ partySize: 7, date: '2000-01-01', zone: 'Interior' }),
    );
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toBe('Mesa para ti y tu familia');
    expect(page.querySelector('.stepper [aria-live]')?.textContent).toContain('7 personas');
    expect((page.querySelector('#zona-interior') as HTMLInputElement).checked).toBe(true);
    // Una fecha que ya pasó se cambia por hoy
    expect((page.querySelector('#fecha') as HTMLInputElement).value).toBe(todayInputValue());
  });
});
