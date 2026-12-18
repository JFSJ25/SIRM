import { Component, HostListener, signal } from '@angular/core';

// Botón para volver al inicio de la página. Aparece cuando se ha bajado más de una pantalla.
@Component({
  selector: 'app-back-to-top',
  templateUrl: './back-to-top.html',
  styleUrl: './back-to-top.css',
})
export class BackToTop {
  protected readonly visible = signal(false);

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.visible.set(window.scrollY > window.innerHeight);
  }

  protected goToTop(): void {
    window.scrollTo({ top: 0 });
    // El foco vuelve al contenido, para seguir con el teclado desde arriba
    document.getElementById('contenido')?.focus({ preventScroll: true });
  }
}
