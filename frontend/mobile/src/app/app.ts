import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

// Marco de la app: Ionic necesita ion-app alrededor y su propio router-outlet,
// que es el que anima el paso de una página a otra.
@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
})
export class App {}
