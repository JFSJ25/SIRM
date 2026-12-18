import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { describe, expect, it } from 'vitest';
import { menuSections } from './menu-data';
import { menuPhotos } from './menu-photos';
import { MenuPage } from './menu-page';

describe('MenuPage', () => {
  it('shows a photo for each section and its dishes in photos, with price and credit', () => {
    TestBed.configureTestingModule({ providers: [provideIonicAngular(), provideRouter([])] });
    const fixture = TestBed.createComponent(MenuPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const dishes = menuSections.flatMap((section) =>
      section.groups.flatMap((group) => group.dishes),
    );
    const photographed = dishes.filter((dish) => dish.photo);

    // Cerrada, cada sección ya muestra la foto de su primer plato
    expect(page.querySelectorAll('ion-accordion ion-thumbnail img')).toHaveLength(
      menuSections.length,
    );
    // Abierta, los platos con foto y su precio; debajo, la lista completa
    const images = [...page.querySelectorAll<HTMLImageElement>('.photos img')];
    expect(images).toHaveLength(photographed.length);
    expect(images.every((image) => image.alt.length > 0)).toBe(true);
    expect(page.querySelectorAll('.photos .tag')).toHaveLength(photographed.length);
    expect(page.querySelectorAll('.dish .price')).toHaveLength(dishes.length);
    // Cada foto tiene autor y licencia, y la carta los cita
    for (const dish of photographed) {
      expect(menuPhotos[dish.photo!], dish.name).toBeDefined();
    }
    expect(page.querySelectorAll('.photo-credits li')).toHaveLength(photographed.length);
  });
});
