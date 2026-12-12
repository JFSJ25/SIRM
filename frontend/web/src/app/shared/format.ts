import { ReservationStatus } from '../core/reservations/reservation.models';

// "2026-12-15" → "martes, 15 de diciembre de 2026"
export function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'full' }).format(
    new Date(year, month - 1, day),
  );
}

export function formatPeople(count: number): string {
  return count === 1 ? '1 persona' : `${count} personas`;
}

export function statusLabel(status: ReservationStatus): string {
  const labels: Record<ReservationStatus, string> = {
    pendiente: 'Pendiente',
    confirmada: 'Confirmada',
    completada: 'Completada',
    no_asistio: 'No asistió',
    cancelada: 'Cancelada',
  };
  return labels[status];
}

// Hoy como "2026-12-15", el formato de los campos de fecha
export function todayInputValue(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

// Fecha y hora de la API (UTC) en la hora del navegador
export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
}
