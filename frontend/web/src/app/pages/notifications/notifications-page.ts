import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import {
  CustomerNotification,
  NotificationsService,
} from '../../core/notifications/notifications.service';
import { formatDateTime } from '../../shared/format';

@Component({
  selector: 'app-notifications-page',
  imports: [RouterLink],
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

  protected markAsRead(id: string): void {
    this.service.markAsRead(id).subscribe({
      next: () => this.load(),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private load(): void {
    this.service.getMine().subscribe({
      next: (notifications) => {
        this.notifications.set(notifications);
        this.error.set('');
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
