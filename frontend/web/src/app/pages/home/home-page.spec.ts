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

    click('[aria-label="Una persona más"]');
    expect(page.querySelector('h1')?.textContent).toContain('Mesa para cinco');
    expect(page.querySelectorAll('.hero-table .seat')).toHaveLength(5);

    // Se guarda con cada cambio, sin pulsar "Ver horarios": sirve si va a "Ingresar"
    click('#zona-terraza');
    const search = TestBed.inject(ReservationSearchService);
    expect(search.criteria()).toEqual({ partySize: 5, date: todayInputValue(), zone: 'Terraza' });

    click('[type="submit"]');
    expect(navigate).toHaveBeenCalledWith(['/reservar']);
  });

  it('shows two dishes in photos with the name and price they have in the menu', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    const photos = page.querySelectorAll<HTMLElement>('.dishes-band .dish-photo');
    expect(photos).toHaveLength(2);
    expect(photos[0].querySelector('img')?.getAttribute('src')).toBe('fotos/costilla-hermos.webp');
    expect(photos[0].textContent).toContain('Costilla Hermos');
    expect(photos[0].querySelector('.tag')?.textContent?.trim()).toBe('$13.50');
    expect(page.querySelector('.dishes-band a')?.getAttribute('href')).toBe('/menu');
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
    expect(page.querySelector('h1')?.textContent).toContain('Mesa para siete');
    expect((page.querySelector('#zona-interior') as HTMLInputElement).checked).toBe(true);
    // Una fecha que ya pasó se cambia por hoy
    expect((page.querySelector('#fecha') as HTMLInputElement).value).toBe(todayInputValue());
  });
});
