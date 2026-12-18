import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { DishCarousel } from './dish-carousel';

describe('DishCarousel', () => {
  let page: HTMLElement;
  let detect: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DishCarousel);
    fixture.detectChanges();
    page = fixture.nativeElement as HTMLElement;
    detect = () => fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  const click = (selector: string) => {
    (page.querySelector(selector) as HTMLElement).click();
    detect();
  };
  const wait = (ms: number) => {
    vi.advanceTimersByTime(ms);
    detect();
  };
  const currentDot = () =>
    [...page.querySelectorAll('.dots button')].findIndex(
      (dot) => dot.getAttribute('aria-current') === 'true',
    );

  it('shows the dishes with the name and price of the menu, and a link to it', () => {
    const slides = page.querySelectorAll<HTMLElement>('.slide');
    expect(slides).toHaveLength(5);
    expect(slides[0].querySelector('img')?.getAttribute('src')).toBe(
      'fotos/inicio-costilla-hermos.webp',
    );
    expect(slides[0].querySelector('img')?.alt).not.toBe('');
    expect(slides[0].querySelector('.name')?.textContent).toBe('Costilla Hermos');
    expect(slides[0].querySelector('.price')?.textContent).toBe('$13.50');
    expect(page.querySelector('.menu-link')?.getAttribute('href')).toBe('/menu');
  });

  it('goes around: after the last photo comes the first, and before the first, the last', () => {
    expect(currentDot()).toBe(0);
    click('[aria-label="Foto anterior"]');
    expect(currentDot()).toBe(4);
    click('[aria-label="Foto siguiente"]');
    expect(currentDot()).toBe(0);
    click('.dots button:nth-child(3)');
    expect(currentDot()).toBe(2);
  });

  it('moves on its own every 6 seconds until it is paused', () => {
    wait(6000);
    expect(currentDot()).toBe(1);
    // Cuatro pasos más: pasa por la última y vuelve a la primera
    wait(4 * 6000);
    expect(currentDot()).toBe(0);

    click('.pause');
    expect(page.querySelector('.pause')?.getAttribute('aria-label')).toBe('Reanudar el carrusel');
    wait(3 * 6000);
    expect(currentDot()).toBe(0);

    click('.pause');
    wait(6000);
    expect(currentDot()).toBe(1);
  });

  it('does not move while the pointer is on it', () => {
    page.querySelector('.showcase')?.dispatchEvent(new MouseEvent('mouseenter'));
    wait(12000);
    expect(currentDot()).toBe(0);
    page.querySelector('.showcase')?.dispatchEvent(new MouseEvent('mouseleave'));
    wait(6000);
    expect(currentDot()).toBe(1);
  });
});
