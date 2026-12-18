import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PhotoCredits } from '../../shared/photo-credits/photo-credits';
import { placePhotos } from '../../shared/place-photos';

// Versión corta de la página de eventos de la web: karaoke, música en vivo,
// celebraciones y el menú de temporada. Todo termina en reservar.
@Component({
  selector: 'app-events-page',
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    PhotoCredits,
    RouterLink,
  ],
  templateUrl: './events-page.html',
  styleUrl: './events-page.css',
})
export class EventsPage {
  protected readonly photos = placePhotos;
  protected readonly credits = [
    placePhotos.karaoke,
    placePhotos.live,
    placePhotos.birthday,
    placePhotos.season,
  ];
}
