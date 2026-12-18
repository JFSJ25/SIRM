import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { menuSections } from '../../public/menu-data';
import { menuPhotos } from '../../public/menu-photos';

// Platos del carrusel, por su foto. El nombre y el precio salen de la carta, así no se
// repiten; la foto ancha es public/fotos/inicio-<clave>.webp
const slidePhotos = ['costilla-hermos', 'mix-picada', 't-bone', 'fetuccini-hermos', 'cappuccino'];
const menuDishes = menuSections.flatMap((section) =>
  section.groups.flatMap((group) => group.dishes),
);

// Cada cuánto pasa sola a la siguiente foto
const autoplayMs = 6000;

// Carrusel de platos al principio del inicio. Es una fila que se desliza (con el dedo,
// la rueda o las flechas) y se detiene en cada foto; la siguiente asoma por el borde para
// que se note que hay más. Es circular: después de la última viene la primera.
// Avanza solo, con un botón para pausar (WCAG 2.2.2); no avanza mientras el puntero o el
// foco están encima, y empieza en pausa si el sistema pide reducir el movimiento.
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
  private readonly reduceMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  protected readonly playing = signal(!this.reduceMotion);
  // El puntero o el foco del teclado están sobre el carrusel
  private holding = false;
  private timer?: ReturnType<typeof setInterval>;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  constructor() {
    this.restart();
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected togglePlaying(): void {
    this.playing.update((playing) => !playing);
  }

  protected hold(holding: boolean): void {
    this.holding = holding;
  }

  // Las flechas y los puntos reinician la cuenta: la foto elegida se ve los 6 segundos
  protected choose(index: number): void {
    this.go(index);
    this.restart();
  }

  private restart(): void {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.playing() && !this.holding) this.go(this.current() + 1);
    }, autoplayMs);
  }

  private go(index: number): void {
    const count = this.slides.length;
    const target = (index + count) % count;
    this.current.set(target);
    const track = this.track().nativeElement;
    const slides = track.children as HTMLCollectionOf<HTMLElement>;
    track.scrollTo?.({
      left: slides[target].offsetLeft - slides[0].offsetLeft,
      behavior: this.reduceMotion ? 'auto' : 'smooth',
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
