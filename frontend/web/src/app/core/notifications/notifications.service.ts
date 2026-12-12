import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';

export interface CustomerNotification {
  id: string;
  reserva: string | null; // código de la reserva
  asunto: string;
  contenido: string;
  leida_en: string | null;
  creada_en: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);

  getMine(): Observable<CustomerNotification[]> {
    return this.http
      .get<{ notificaciones: CustomerNotification[] }>('/api/notificaciones')
      .pipe(map((response) => response.notificaciones));
  }

  markAsRead(id: string): Observable<unknown> {
    return this.http.patch(`/api/notificaciones/${id}/leida`, {});
  }
}
