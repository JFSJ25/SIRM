export type AdminReservationStatus =
  'pendiente' | 'confirmada' | 'completada' | 'no_asistio' | 'cancelada';
export type AdminReservationOrigin = 'cliente' | 'telefono' | 'presencial';
export type AdminZone = 'Interior' | 'Terraza';

export interface AdminReservation {
  id: string | number;
  code: string;
  guestName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tableNumber: number;
  zone: AdminZone;
  status: AdminReservationStatus;
  origin: AdminReservationOrigin;
}

export interface AdminTable {
  id: number;
  number: number;
  capacity: number;
  zone: AdminZone;
  active: boolean;
}

export interface RestaurantDay {
  day: string;
  label: string;
  open: boolean;
  opens: string;
  closes: string;
}

export interface EntryTurn {
  id: number;
  name: string;
  starts: string;
  lastEntry: string;
  minGuests: number;
  maxGuests: number;
  active: boolean;
}

export interface RestaurantSettings {
  smallGroupDuration: number;
  largeGroupDuration: number;
  minAdvanceHours: number;
  maxAdvanceDays: number;
  clientActiveReservationLimit: number;
  noShowGraceMinutes: number;
}

export interface Closure {
  id: number;
  date: string;
  reason: string;
}

export interface TableBlock {
  id: number;
  tableNumber: number;
  from: string;
  to: string;
  reason: string;
}

export interface StaffAccount {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

export interface AuditEntry {
  id: string | number;
  date: string;
  time: string;
  actor: string;
  action: string;
  reference: string;
  detail: string;
}
