import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AuthUser } from '../../core/auth/auth.models';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  function open(user: Partial<AuthUser> | null): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: signal(user), logout: () => undefined } },
      ],
    });
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('greets the customer by the first name and leads to the profile', () => {
    const page = open({ nombre: 'Ana María Pérez', rol: 'cliente' });
    // Dos copias del saludo (barra ancha y menú plegado); el CSS muestra una sola
    const greetings = page.querySelectorAll<HTMLAnchorElement>('a.account');
    expect(greetings).toHaveLength(2);
    for (const greeting of greetings) {
      expect(greeting.getAttribute('href')).toBe('/perfil');
      expect(greeting.querySelector('.name')?.textContent?.trim()).toBe('Hola, Ana');
      // El lector de pantalla dice también adónde lleva
      expect(greeting.textContent).toContain('ir a mi perfil');
    }
    // El saludo reemplaza a "Mi perfil": no se repite el enlace
    const links = [...page.querySelectorAll('.main-nav a')].map((a) => a.textContent?.trim());
    expect(links).not.toContain('Mi perfil');
  });

  it('drops the "Hola," of a long name in the wide bar, where there is no room', () => {
    // "Ana" cabe junto a "Hola,"; "Maximilianooo" no, y el nombre pesa más que el saludo
    const short = open({ nombre: 'Ana Pérez', rol: 'cliente' });
    expect(short.querySelector('a.account.wide')?.classList.contains('long')).toBe(false);

    TestBed.resetTestingModule();
    const long = open({ nombre: 'Maximilianooo Pérez', rol: 'cliente' });
    expect(long.querySelector('a.account.wide')?.classList.contains('long')).toBe(true);
    // El menú plegado tiene sitio y conserva el saludo entero
    expect(long.querySelector('a.account.compact .name')?.textContent?.trim()).toBe(
      'Hola, Maximilianooo',
    );
  });

  it('leads the staff to their panel and greets nobody without a session', () => {
    const staff = open({ nombre: 'Luis Mora', rol: 'personal' });
    expect(staff.querySelector('a.account')?.getAttribute('href')).toBe('/personal');
    expect(staff.querySelector('a.account')?.textContent).toContain('ir al panel');

    TestBed.resetTestingModule();
    const visitor = open(null);
    expect(visitor.querySelector('a.account')).toBeNull();
  });

  it('closes the folded menu with a click outside the header, not with one inside', () => {
    const toggle = open(null).querySelector<HTMLButtonElement>('.menu-toggle')!;
    // aria-expanded se lee tras pintar de nuevo el componente
    const expanded = () => {
      TestBed.tick();
      return toggle.getAttribute('aria-expanded');
    };
    document.body.append(toggle.closest('header')!.parentElement!);

    toggle.querySelector('span')!.click();
    expect(expanded()).toBe('true');

    document.body.click();
    expect(expanded()).toBe('false');
  });
});
