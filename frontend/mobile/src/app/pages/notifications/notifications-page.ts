import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton, IonContent, IonHeader, IonNote, IonRefresher, IonRefresherContent, IonText,
  IonTitle, IonToolbar
} from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import {
  CustomerNotification, NotificationsService
} from '../../core/notifications/notifications.service';
import { formatDateTime } from '../../shared/format';

// Centro de notificaciones de la app (RF-26). Los correos los envía api-web.
@Component({
  selector: 'app-notifications-page',
  imports: [
    IonButton, IonContent, IonHeader, IonNote, IonRefresher, IonRefresherContent, IonText,
    IonTitle, IonToolbar, RouterLink
  ],
  templateUrl: './notifications-page.html',
  styleUrl: './notifications-page.css',
})
export class NotificationsPage {
  private readonly service = inject(NotificationsService);
  protected readonly notifications = signal<CustomerNotification[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly formatDateTime = formatDateTime;

  constructor() {
    this.load();
  }

  // Al volver a la pestaña puede haber avisos nuevos (por ejemplo, de la web)
  protected ionViewWillEnter(): void {
    this.load();
  }

  protected refresh(event: CustomEvent): void {
    this.load(() => void (event.target as HTMLIonRefresherElement).complete());
  }

  protected markAsRead(id: string): void {
    this.service.markAsRead(id).subscribe({
      next: () => this.load(),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private load(done?: () => void): void {
    this.service.getMine().subscribe({
      next: (notifications) => {
        this.notifications.set(notifications);
        this.error.set('');
        this.loading.set(false);
        done?.();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
        done?.();
      },
    });
  }
}
