import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-site-header',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  host: { '(document:click)': 'closeMenuFromOutside($event)' },
})
export class SiteHeader {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly menuOpen = signal(false);
  // "Hola, Ana": solo el primer nombre, para que quepa. El cliente va a su perfil; el
  // personal y el administrador, a su panel
  protected readonly account = computed(() => {
    const user = this.auth.user();
    if (!user) return null;
    const name = user.nombre.trim().split(/\s+/)[0];
    // En la barra ancha el saludo dispone de unos 79 px de texto. Si el nombre no cabe
    // junto a "Hola, " (que se lleva 38 px), se deja solo el nombre: vale más verlo
    // entero que leer "Hola, Ma…"
    const long = name.length > 4;
    if (user.rol === 'cliente') return { name, long, link: '/perfil', goal: 'ir a mi perfil' };
    const link = user.rol === 'administrador' ? '/admin' : '/personal';
    return { name, long, link, goal: 'ir al panel' };
  });

  protected toggleMenu(): void {
    this.menuOpen.update((isOpen) => !isOpen);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  // Un clic en la página, por ejemplo en el índice de la carta, cierra el menú plegado:
  // abierto, taparía la sección a la que se salta
  protected closeMenuFromOutside(event: Event): void {
    if (!this.element.nativeElement.contains(event.target as Node)) this.closeMenu();
  }

  protected logout(): void {
    this.closeMenu();
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }
}
