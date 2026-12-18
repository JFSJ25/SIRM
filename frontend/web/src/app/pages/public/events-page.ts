import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PhotoCredits } from '../../shared/photo-credits/photo-credits';
import { placePhotos } from './place-photos';

// Lo que pasa en el local además de comer: karaoke, música en vivo, celebraciones
// y los menús de temporada. Todo lleva a reservar, que es lo que sí hace el sistema.
@Component({
  selector: 'app-events-page',
  imports: [PhotoCredits, RouterLink],
  templateUrl: './events-page.html',
  styleUrl: './events-page.css',
})
export class EventsPage {
  protected readonly photos = placePhotos;
  protected readonly credits = [
    placePhotos.karaoke,
    placePhotos.live,
    placePhotos.birthday,
    placePhotos.family,
    placePhotos.company,
    placePhotos.season,
  ];
}
