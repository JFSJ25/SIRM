import { ReservationStatus } from '../core/reservations/reservation.models';

// "2026-12-15" → "martes, 15 de diciembre de 2026"
export function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'full' }).format(
    new Date(year, month - 1, day),
  );
}

// "2026-12-15" → "mar 15 dic", para las tarjetas de la lista
export function formatShortDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('es-EC', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
    .format(new Date(year, month - 1, day))
    .replace(/\./g, '');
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

// "2026-12-15" → { weekday: 'mar', day: 15, month: 'dic' }, para los botones de los días y
// el bloque de fecha de las tarjetas (como en la web)
export function dateParts(value: string): { weekday: string; day: number; month: string } {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('es-EC', options).format(date).replace('.', '');
  return { weekday: part({ weekday: 'short' }), day, month: part({ month: 'short' }) };
}

// Hoy como "2026-12-15", el formato que usan los campos de fecha y la API
export function todayInputValue(daysFromToday = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Fecha y hora que devuelve la API (UTC) en la hora del teléfono
export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
}
