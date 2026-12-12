import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import {
  AvailabilityResponse,
  CreateReservationRequest,
  CreatedReservation,
  CustomerReservation,
} from './reservation.models';

@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private readonly http = inject(HttpClient);

  getAvailability(date: string, partySize: number, zone: string): Observable<AvailabilityResponse> {
    const query = new URLSearchParams({
      fecha: date,
      personas: String(partySize),
      zona: zone,
    });
    return this.http.get<AvailabilityResponse>(`/api/reservations/availability?${query}`);
  }

  create(request: CreateReservationRequest): Observable<CreatedReservation> {
    return this.http
      .post<{ reserva: CreatedReservation }>('/api/reservations', request)
      .pipe(map((response) => response.reserva));
  }

  getMine(): Observable<CustomerReservation[]> {
    return this.http
      .get<{ reservas: CustomerReservation[] }>('/api/reservations/mine')
      .pipe(map((response) => response.reservas));
  }

  cancel(code: string): Observable<void> {
    return this.http.patch<void>(`/api/reservations/${encodeURIComponent(code)}/cancel`, {});
  }
}
