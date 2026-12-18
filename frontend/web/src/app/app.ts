import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BackToTop } from './shared/back-to-top/back-to-top';
import { SiteFooter } from './shared/site-footer/site-footer';
import { SiteHeader } from './shared/site-header/site-header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, BackToTop],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // El panel del personal y del administrador tiene su propio menú, sin encabezado ni pie
  protected readonly isPanelRoute = signal(false);
  private readonly router = inject(Router);

  constructor() {
    this.setPanelRoute(this.router.url);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((event) => {
        this.setPanelRoute(event.urlAfterRedirects);
        // Cada página nueva empieza arriba; con un ancla (/menu#postres) el navegador baja a ella
        if (!event.urlAfterRedirects.includes('#')) {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      });
  }

  private setPanelRoute(url: string): void {
    this.isPanelRoute.set(/^\/(admin|personal)(\/|\?|$)/.test(url));
  }
}
