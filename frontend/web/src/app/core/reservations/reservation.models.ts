export interface AvailabilityResponse {
  horarios: { hora: string }[];
  anticipacion_maxima_dias: number;
  duracion_reserva_hasta_6_minutos: number;
  duracion_reserva_mas_de_6_minutos: number;
}

export interface CreateReservationRequest {
  fecha: string;
  hora: string;
  personas: number;
  zona: string;
  telefono: string;
  observaciones: string;
}

export interface CreatedReservation {
  id: string;
  codigo: string;
  fecha: string;
  hora: string;
  hora_fin: string;
  personas: number;
  mesa: number;
  zona: string;
  estado: 'confirmada';
  observaciones: string;
}

export type ReservationStatus =
  'pendiente' | 'confirmada' | 'completada' | 'no_asistio' | 'cancelada';

export interface CustomerReservation {
  codigo: string;
  fecha: string;
  hora: string;
  personas: number;
  estado: ReservationStatus;
  observaciones: string;
  mesa: number;
  zona: string;
}
