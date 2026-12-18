import { Component } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { callOutline, logoWhatsapp, mailOutline, navigateOutline } from 'ionicons/icons';
import { PhotoCredits } from '../../shared/photo-credits/photo-credits';
import { placePhotos } from '../../shared/place-photos';

// Quiénes somos y cómo contactarnos, en una sola pantalla: en el teléfono lo que se busca
// es llamar, escribir por WhatsApp o saber cómo llegar.
@Component({
  selector: 'app-about-page',
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
    PhotoCredits,
  ],
  templateUrl: './about-page.html',
  styleUrl: './about-page.css',
})
export class AboutPage {
  protected readonly photos = placePhotos;
  protected readonly places = [
    { ...placePhotos.terrace, text: 'Al aire libre' },
    { ...placePhotos.indoor, text: 'Bajo techo' },
  ];
  protected readonly credits = [placePhotos.grill, placePhotos.terrace, placePhotos.indoor];

  constructor() {
    addIcons({ callOutline, logoWhatsapp, mailOutline, navigateOutline });
  }
}
