import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PhotoCredits } from '../../shared/photo-credits/photo-credits';
import { menuSections } from './menu-data';
import { menuPhotos } from './menu-photos';

const dishesOf = (section: (typeof menuSections)[number]) =>
  section.groups.flatMap((group) => group.dishes);

// El menú, solo informativo: aquí no se piden platos, se reserva la mesa.
// El contenido está en menu-data.ts y las fotos en menu-photos.ts; esta página los compone.
@Component({
  selector: 'app-menu-page',
  imports: [PhotoCredits, RouterLink],
  templateUrl: './menu-page.html',
  styleUrl: './menu-page.css',
})
export class MenuPage {
  // Cada sección abre con los platos que tienen foto; la lista completa va debajo
  protected readonly sections = menuSections.map((section) => ({
    ...section,
    photographed: dishesOf(section).filter((dish) => dish.photo),
  }));
  protected readonly photos = menuPhotos;
  protected readonly credits = this.sections.flatMap((section) =>
    section.photographed.map((dish) => ({
      name: menuPhotos[dish.photo!].label ?? dish.name,
      ...menuPhotos[dish.photo!],
    })),
  );
}
