import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Dónde estamos y cómo hablar con nosotros. No hay formulario: el sistema no recibe
// mensajes de contacto (sección 8 del alcance), así que se ofrecen WhatsApp, teléfono y correo.
@Component({
  selector: 'app-contact-page',
  imports: [RouterLink],
  templateUrl: './contact-page.html',
  styleUrl: './contact-page.css',
})
export class ContactPage {}
