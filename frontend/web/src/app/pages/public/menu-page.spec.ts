import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { menuSections } from './menu-data';
import { menuPhotos } from './menu-photos';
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

  it('opens each section with its dishes in photos, each with its price, text and credit', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(MenuPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const photographed = menuSections
      .flatMap((section) => section.groups.flatMap((group) => group.dishes))
      .filter((dish) => dish.photo);

    // Cada foto que nombra la carta tiene datos de autor y licencia
    for (const dish of photographed) {
      expect(menuPhotos[dish.photo!], dish.name).toBeDefined();
    }
    // Todas las secciones abren con al menos una foto
    for (const section of page.querySelectorAll('.menu-section')) {
      expect(section.querySelector('.photos img'), section.id).not.toBeNull();
    }
    const images = [...page.querySelectorAll<HTMLImageElement>('.photos img')];
    expect(images).toHaveLength(photographed.length);
    expect(images.every((image) => image.alt.length > 0)).toBe(true);
    expect(page.querySelectorAll('.photos .tag')).toHaveLength(photographed.length);
    // Las licencias piden citar al autor: un crédito por foto
    expect(page.querySelectorAll('.photo-credits li')).toHaveLength(photographed.length);
  });
});
