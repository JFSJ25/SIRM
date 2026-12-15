import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { menuSections } from './menu-data';
import { MenuPage } from './menu-page';

describe('MenuPage', () => {
  it('lists every section of the menu, with a price for each dish', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(MenuPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelectorAll('.menu-section')).toHaveLength(menuSections.length);
    expect(page.querySelectorAll('.menu-index a')).toHaveLength(menuSections.length);
    // Cada plato muestra su precio: no se queda ninguno sin él
    const dishes = menuSections.flatMap((section) =>
      section.groups.flatMap((group) => group.dishes),
    );
    expect(page.querySelectorAll('.dish')).toHaveLength(dishes.length);
    expect(page.querySelectorAll('.dish .price')).toHaveLength(dishes.length);
    // El índice lleva a cada sección por su ancla
    expect(page.querySelector('.menu-index a')?.getAttribute('href')).toBe(
      `/menu#${menuSections[0].id}`,
    );
  });
});
