import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Lo que pasa en el local además de comer: karaoke, música en vivo, celebraciones
// y los menús de temporada. Todo lleva a reservar, que es lo que sí hace el sistema.
@Component({
  selector: 'app-events-page',
  imports: [RouterLink],
  templateUrl: './events-page.html',
  styleUrl: './events-page.css',
})
export class EventsPage {}
