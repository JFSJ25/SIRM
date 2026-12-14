import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { apiUrl } from '../../core/api';
import { CustomerNotification } from '../../core/notifications/notifications.service';
import { NotificationsPage } from './notifications-page';

describe('NotificationsPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<NotificationsPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NotificationsPage);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  function load(notifications: CustomerNotification[]): void {
    http.expectOne(`${apiUrl}/notificaciones`).flush({ notificaciones: notifications });
    fixture.detectChanges();
  }

  it('marks a notification as read and reads the list again (RF-26)', () => {
    load([notification('7', null)]);
    expect(page.querySelectorAll('.notification.unread')).toHaveLength(1);

    (page.querySelector('.read-button') as HTMLElement).click();
    fixture.detectChanges();

    const request = http.expectOne(`${apiUrl}/notificaciones/7/leida`);
    expect(request.request.method).toBe('PATCH');
    request.flush({ notificacion: {} });
    load([notification('7', '2026-12-13T18:00:00.000Z')]);

    expect(page.querySelectorAll('.notification.unread')).toHaveLength(0);
    expect(page.querySelector('.read-button')).toBeNull();
  });

  it('explains that there are no notices yet', () => {
    load([]);
    expect(page.querySelector('.empty')?.textContent).toContain('Aún no hay avisos');
  });
});

function notification(id: string, readAt: string | null): CustomerNotification {
  return {
    id,
    reserva: 'RES-20270210-0003',
    asunto: 'Reserva confirmada',
    contenido: 'Tu mesa quedó reservada.',
    leida_en: readAt,
    creada_en: '2026-12-13T17:00:00.000Z',
  };
}
