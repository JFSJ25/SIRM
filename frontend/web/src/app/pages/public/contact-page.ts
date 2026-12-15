import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

// Dónde estamos y cómo escribirnos. El formulario no envía nada: el sistema no maneja
// mensajes de contacto (sección 8 del alcance), solo confirma en pantalla.
@Component({
  selector: 'app-contact-page',
  imports: [RouterLink],
  templateUrl: './contact-page.html',
  styleUrl: './contact-page.css',
})
export class ContactPage {
  protected readonly sent = signal(false);

  protected send(event: Event): void {
    event.preventDefault();
    (event.target as HTMLFormElement).reset();
    this.sent.set(true);
  }
}
