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

// Título de la búsqueda, en tono cercano. Desde 5 personas ya no dice el número: el
// número exacto se ve y se anuncia junto a los botones − y +.
export function partyTitle(count: number): string {
  const titles = [
    'Mesa para ti',
    'Mesa para ti y tu pareja',
    'Mesa para ti, tu pareja y tu amigo',
    'Mesa para ti, tu pareja, tu amigo y tu ex',
  ];
  return count >= 5 ? 'Mesa para ti y tu familia' : (titles[count - 1] ?? titles[0]);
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

// Clases de color de cada estado (styles.css)
export const statusColors: Record<ReservationStatus, string> = {
  pendiente: 'status-pending',
  confirmada: 'status-confirmed',
  completada: 'status-completed',
  no_asistio: 'status-no-show',
  cancelada: 'status-cancelled',
};

// "2026-12-15" → { weekday: 'mar', day: 15, month: 'dic' }, para mostrar la fecha como calendario
export function dateParts(value: string): { weekday: string; day: number; month: string } {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('es-EC', options).format(date).replace('.', '');
  return { weekday: part({ weekday: 'short' }), day, month: part({ month: 'short' }) };
}

// Hoy como "2026-12-15", el formato de los campos de fecha. Con -30: hace 30 días
export function todayInputValue(daysFromToday = 0): string {
  const today = new Date();
  today.setDate(today.getDate() + daysFromToday);
  return toInputValue(today);
}

// El día siguiente (1) o el anterior (-1) de una fecha "2026-12-15"
export function addDays(value: string, days: number): string {
  const [year, month, day] = value.split('-').map(Number);
  return toInputValue(new Date(year, month - 1, day + days));
}

function toInputValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Fecha y hora de la API (UTC) en la hora del navegador
export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
}
