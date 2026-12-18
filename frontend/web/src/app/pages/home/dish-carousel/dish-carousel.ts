import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { menuSections } from '../../public/menu-data';
import { menuPhotos } from '../../public/menu-photos';

// Platos del carrusel, por su foto. El nombre y el precio salen de la carta, así no se
// repiten; la foto ancha es public/fotos/inicio-<clave>.webp
const slidePhotos = ['costilla-hermos', 'mix-picada', 't-bone', 'fetuccini-hermos', 'cappuccino'];
const menuDishes = menuSections.flatMap((section) =>
  section.groups.flatMap((group) => group.dishes),
);

// Carrusel de platos al principio del inicio. Es una fila que se desliza (con el dedo,
// la rueda o las flechas) y se detiene en cada foto; la siguiente asoma por el borde para
// que se note que hay más. No avanza solo: así nadie pierde la foto que está mirando.
@Component({
  selector: 'app-dish-carousel',
  imports: [RouterLink],
  templateUrl: './dish-carousel.html',
  styleUrl: './dish-carousel.css',
})
export class DishCarousel {
  protected readonly slides = slidePhotos.map((photo) => ({
    ...menuDishes.find((dish) => dish.photo === photo)!,
    alt: menuPhotos[photo].alt,
  }));
  protected readonly current = signal(0);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  protected go(index: number): void {
    const target = Math.max(0, Math.min(index, this.slides.length - 1));
    this.current.set(target);
    const track = this.track().nativeElement;
    const slides = track.children as HTMLCollectionOf<HTMLElement>;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo?.({
      left: slides[target].offsetLeft - slides[0].offsetLeft,
      behavior: reduce ? 'auto' : 'smooth',
    });
  }

  // Al deslizar con el dedo o la rueda, los puntos siguen a la foto que quedó a la vista
  protected onScroll(): void {
    const track = this.track().nativeElement;
    const slides = track.children as HTMLCollectionOf<HTMLElement>;
    const step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 1;
    this.current.set(Math.round(track.scrollLeft / step));
  }
}
