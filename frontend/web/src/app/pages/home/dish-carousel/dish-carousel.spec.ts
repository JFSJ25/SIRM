import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DishCarousel } from './dish-carousel';

describe('DishCarousel', () => {
  it('shows the dishes with the name and price of the menu, and moves with the arrows', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DishCarousel);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const click = (selector: string) => {
      (page.querySelector(selector) as HTMLElement).click();
      fixture.detectChanges();
    };
    const currentDot = () =>
      [...page.querySelectorAll('.dots button')].findIndex(
        (dot) => dot.getAttribute('aria-current') === 'true',
      );

    const slides = page.querySelectorAll<HTMLElement>('.slide');
    expect(slides).toHaveLength(5);
    expect(slides[0].querySelector('img')?.getAttribute('src')).toBe(
      'fotos/inicio-costilla-hermos.webp',
    );
    expect(slides[0].querySelector('img')?.alt).not.toBe('');
    // Nombre y precio, los mismos de la carta
    expect(slides[0].querySelector('.name')?.textContent).toBe('Costilla Hermos');
    expect(slides[0].querySelector('.price')?.textContent).toBe('$13.50');

    // Empieza en la primera: no hay anterior
    expect(currentDot()).toBe(0);
    expect(page.querySelector<HTMLButtonElement>('[aria-label="Foto anterior"]')?.disabled).toBe(
      true,
    );
    click('[aria-label="Foto siguiente"]');
    expect(currentDot()).toBe(1);
    // Los puntos llevan a cualquier foto; en la última no hay siguiente
    click('.dots button:last-child');
    expect(currentDot()).toBe(4);
    expect(page.querySelector<HTMLButtonElement>('[aria-label="Foto siguiente"]')?.disabled).toBe(
      true,
    );

    expect(page.querySelector('.menu-link')?.getAttribute('href')).toBe('/menu');
  });
});
