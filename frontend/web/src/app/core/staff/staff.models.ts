import { Reservation, ReservationRequest } from '../reservations/reservation.models';

export type ReservationOrigin = 'cliente' | 'telefono' | 'presencial';

export interface StaffReservation extends Reservation {
  usuario_id: string | null; // null: cliente sin cuenta
  nombre_contacto: string;
  telefono_contacto: string;
  origen: ReservationOrigin;
}

export interface ReservationFilters {
  fecha: string; // vacío: todas las fechas
  estado: string;
  zona: string;
  cliente: string;
}

// Con cuenta se envía cliente_id; sin cuenta, nombre y teléfono
export interface StaffReservationRequest extends ReservationRequest {
  cliente_id?: string;
  nombre?: string;
  telefono?: string;
  origen: string;
  observaciones: string;
}

export interface DaySummary {
  reservas_activas_hoy: number;
  comensales_hoy: number;
  pendientes_hoy: number;
  mesas_reservadas_hoy: number;
  mesas_activas: number;
  total_mesas: number;
}

export interface NoShowAlert {
  usuario_id: string;
  nombre: string;
  telefono: string;
  estado: 'activo' | 'inactivo';
  inasistencias: number;
  ultima_inasistencia: string;
}

export interface Customer {
  id: string;
  nombre: string;
  telefono: string;
  estado: 'activo' | 'inactivo';
}

export interface AvailableTable {
  id: string;
  numero: number;
  capacidad: number;
  zona: string;
}
