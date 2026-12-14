import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import { apiUrl } from '../api';
import {
  AvailabilityResponse,
  CreateReservationRequest,
  CustomerReservation,
  Reservation,
  ReservationRequest,
} from './reservation.models';

// Las rutas son las de la sección 11.2 del alcance (api-mobile, puerto 3001)
@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private readonly http = inject(HttpClient);

  getAvailability(
    date: string,
    partySize: number,
    zone?: string,
  ): Observable<AvailabilityResponse> {
    const params = { fecha: date, personas: partySize, ...(zone && { zona: zone }) };
    return this.http.get<AvailabilityResponse>(`${apiUrl}/disponibilidad`, { params });
  }

  create(request: CreateReservationRequest): Observable<Reservation> {
    return this.http
      .post<{ reserva: Reservation }>(`${apiUrl}/reservas`, request)
      .pipe(map((response) => response.reserva));
  }

  getMine(): Observable<CustomerReservation[]> {
    return this.http
      .get<{ reservas: CustomerReservation[] }>(`${apiUrl}/reservas/mias`)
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

  private url(code: string): string {
    return `${apiUrl}/reservas/${encodeURIComponent(code)}`;
  }
}
