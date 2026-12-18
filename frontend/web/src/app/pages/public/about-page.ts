import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PhotoCredits } from '../../shared/photo-credits/photo-credits';
import { placePhotos } from './place-photos';

// Quiénes somos: historia, los dos ambientes, lo que nos importa y los datos para venir.
@Component({
  selector: 'app-about-page',
  imports: [PhotoCredits, RouterLink],
  templateUrl: './about-page.html',
  styleUrl: './about-page.css',
})
export class AboutPage {
  protected readonly photos = placePhotos;
  protected readonly places = [
    { ...placePhotos.terrace, text: 'Al aire libre, y tu mascota también es bienvenida.' },
    { ...placePhotos.indoor, text: 'Bajo techo, para una comida tranquila o una sobremesa larga.' },
  ];
  protected readonly credits = [placePhotos.grill, placePhotos.terrace, placePhotos.indoor];
}
