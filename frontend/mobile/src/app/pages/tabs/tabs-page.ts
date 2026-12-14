import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, listOutline, notificationsOutline, personOutline } from 'ionicons/icons';

// Las cuatro pestañas del cliente. Ionic mantiene viva cada página al cambiar de pestaña,
// así que la búsqueda de horarios no se pierde al mirar las notificaciones.
@Component({
  selector: 'app-tabs-page',
  imports: [IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  templateUrl: './tabs-page.html',
})
export class TabsPage {
  constructor() {
    addIcons({ calendarOutline, listOutline, notificationsOutline, personOutline });
  }
}
