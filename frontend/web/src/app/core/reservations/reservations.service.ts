import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import {
  AvailabilityResponse,
  CreateReservationRequest,
  CustomerReservation,
  ReminderAction,
  ReminderResponse,
  Reservation,
  ReservationRequest,
} from './reservation.models';

@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private readonly http = inject(HttpClient);

  getAvailability(
    date: string,
    partySize: number,
    zone?: string,
  ): Observable<AvailabilityResponse> {
    const params = { fecha: date, personas: partySize, ...(zone && { zona: zone }) };
    return this.http.get<AvailabilityResponse>('/api/disponibilidad', { params });
  }

  create(request: CreateReservationRequest): Observable<Reservation> {
    return this.http
      .post<{ reserva: Reservation }>('/api/reservas', request)
      .pipe(map((response) => response.reserva));
  }

  getMine(): Observable<CustomerReservation[]> {
    return this.http
      .get<{ reservas: CustomerReservation[] }>('/api/reservas/mias')
      .pipe(map((response) => response.reservas));
  }

  getByCode(code: string): Observable<Reservation> {
    return this.http
      .get<{ reserva: Reservation }>(this.url(code))
      .pipe(map((response) => response.reserva));
  }

  update(code: string, request: ReservationRequest): Observable<Reservation> {
    return this.http
      .put<{ reserva: Reservation }>(this.url(code), request)
      .pipe(map((response) => response.reserva));
  }

  cancel(code: string): Observable<unknown> {
    return this.http.patch(`${this.url(code)}/cancelar`, {});
  }

  // Con el token del correo, sin sesión (RF-29)
  answerReminder(token: string, action: ReminderAction): Observable<ReminderResponse> {
    return this.http.post<ReminderResponse>('/api/recordatorios/responder', {
      token,
      accion: action,
    });
  }

  private url(code: string): string {
    return `/api/reservas/${encodeURIComponent(code)}`;
  }
}
