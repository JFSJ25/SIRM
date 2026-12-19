import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import {
  Reservation,
  ReservationRequest,
  ReservationStatus,
} from '../reservations/reservation.models';
import {
  AvailableTable,
  Customer,
  DaySummary,
  NoShowAlert,
  RelocationAlert,
  ReservationFilters,
  StaffReservation,
  StaffReservationRequest,
  TableSlot,
} from './staff.models';

// Lo que hacen el personal y el administrador con las reservas de los clientes
@Injectable({ providedIn: 'root' })
export class StaffService {
  private readonly http = inject(HttpClient);

  getReservations(filters: Partial<ReservationFilters>): Observable<StaffReservation[]> {
    return this.http
      .get<{ reservas: StaffReservation[] }>('/api/personal/reservas', { params: { ...filters } })
      .pipe(map((response) => response.reservas));
  }

  // El filtro "cliente" también busca por código
  getByCode(code: string): Observable<StaffReservation | undefined> {
    return this.getReservations({ cliente: code }).pipe(map((reservations) => reservations[0]));
  }

  getDaySummary(): Observable<DaySummary> {
    return this.http
      .get<{ resumen: DaySummary }>('/api/personal/resumen-dia')
      .pipe(map((response) => response.resumen));
  }

  getNoShowAlerts(): Observable<NoShowAlert[]> {
    return this.http
      .get<{ alertas: NoShowAlert[] }>('/api/personal/alertas-inasistencia')
      .pipe(map((response) => response.alertas));
  }

  getRelocationAlerts(): Observable<RelocationAlert[]> {
    return this.http
      .get<{ reservas: RelocationAlert[] }>('/api/personal/reservas-por-reubicar')
      .pipe(map((response) => response.reservas));
  }

  getTableGrid(date: string): Observable<TableSlot[]> {
    return this.http
      .get<{ cuadricula: TableSlot[] }>('/api/personal/cuadricula', { params: { fecha: date } })
      .pipe(map((response) => response.cuadricula));
  }

  searchCustomers(search: string): Observable<Customer[]> {
    return this.http
      .get<{ clientes: Customer[] }>('/api/personal/clientes', { params: { busqueda: search } })
      .pipe(map((response) => response.clientes));
  }

  create(request: StaffReservationRequest): Observable<Reservation> {
    return this.http
      .post<{ reserva: Reservation }>('/api/personal/reservas', request)
      .pipe(map((response) => response.reserva));
  }

  update(code: string, request: ReservationRequest): Observable<Reservation> {
    return this.http
      .put<{ reserva: Reservation }>(this.url(code), request)
      .pipe(map((response) => response.reserva));
  }

  // El motivo es obligatorio solo al cancelar
  changeStatus(code: string, status: ReservationStatus, reason?: string): Observable<unknown> {
    return this.http.patch(`${this.url(code)}/estado`, { estado: status, motivo: reason });
  }

  getAvailableTables(code: string): Observable<AvailableTable[]> {
    return this.http
      .get<{ mesas: AvailableTable[] }>(`${this.url(code)}/mesas-disponibles`)
      .pipe(map((response) => response.mesas));
  }

  changeTable(code: string, tableId: string): Observable<unknown> {
    return this.http.patch(`${this.url(code)}/mesa`, { mesa_id: tableId });
  }

  private url(code: string): string {
    return `/api/personal/reservas/${encodeURIComponent(code)}`;
  }
}
