import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { menuSections } from './menu-data';

// La carta, solo informativa: aquí no se piden platos, se reserva la mesa.
// El contenido está en menu-data.ts; esta página solo lo compone.
@Component({
  selector: 'app-menu-page',
  imports: [RouterLink],
  templateUrl: './menu-page.html',
  styleUrl: './menu-page.css',
})
export class MenuPage {
  protected readonly sections = menuSections;
}
