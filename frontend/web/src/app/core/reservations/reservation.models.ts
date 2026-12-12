export interface TimeSlot {
  hora: string;
}

export interface AvailabilityResponse {
  mensaje: string;
  horarios: TimeSlot[];
  // Solo llega si la zona pedida no tiene horarios y la otra sí (RF-11)
  otra_zona: { zona: string; horarios: TimeSlot[] } | null;
}

export interface ReservationRequest {
  fecha: string;
  hora: string;
  personas: number;
  zona?: string; // sin preferencia no se envía
}

export interface CreateReservationRequest extends ReservationRequest {
  observaciones: string;
}

export type ReservationStatus =
  'pendiente' | 'confirmada' | 'completada' | 'no_asistio' | 'cancelada';

export interface Reservation {
  codigo: string;
  fecha: string;
  hora: string;
  hora_fin: string;
  personas: number;
  mesa: number;
  zona: string;
  zona_preferida_id: number | string | null; // null: el cliente no tenía preferencia
  estado: ReservationStatus;
  observaciones: string | null;
}

export interface CustomerReservation extends Reservation {
  proxima: boolean;
}

export type ReminderAction = 'confirmar' | 'cancelar';

export interface ReminderResponse {
  mensaje: string;
  reserva: Reservation;
}
