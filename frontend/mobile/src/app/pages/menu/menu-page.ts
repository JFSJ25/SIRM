import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonThumbnail,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PhotoCredits } from '../../shared/photo-credits/photo-credits';
import { menuSections } from './menu-data';
import { menuPhotos } from './menu-photos';

const dishesOf = (section: (typeof menuSections)[number]) =>
  section.groups.flatMap((group) => group.dishes);

// La carta, solo informativa. Cada sección se abre y se cierra; se abre una a la vez
// para no dejar una lista interminable en una pantalla de teléfono. Cerrada, cada sección
// muestra la foto de su primer plato; abierta, sus platos con foto y debajo la lista.
@Component({
  selector: 'app-menu-page',
  imports: [
    IonAccordion,
    IonAccordionGroup,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonThumbnail,
    IonTitle,
    IonToolbar,
    PhotoCredits,
    RouterLink,
  ],
  templateUrl: './menu-page.html',
  styleUrl: './menu-page.css',
})
export class MenuPage {
  protected readonly sections = menuSections.map((section) => ({
    ...section,
    photographed: dishesOf(section).filter((dish) => dish.photo),
  }));
  protected readonly photos = menuPhotos;
  protected readonly credits = this.sections.flatMap((section) =>
    section.photographed.map((dish) => ({
      name: menuPhotos[dish.photo!].label ?? dish.name,
      ...menuPhotos[dish.photo!],
    })),
  );
}
