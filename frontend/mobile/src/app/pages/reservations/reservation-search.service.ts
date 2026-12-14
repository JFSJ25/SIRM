import { Injectable, signal } from '@angular/core';
import { todayInputValue } from '../../shared/format';
import { ReservationCriteria } from './reservation.models';

const storageKey = 'sirm.reservation-search';

// La última búsqueda del cliente (personas, día y zona), igual que en la web. Se guarda
// para que no se pierda si la sesión vence a mitad de la búsqueda y la app vuelve al ingreso.
@Injectable({ providedIn: 'root' })
export class ReservationSearchService {
  // null: el cliente todavía no eligió nada
  readonly criteria = signal<ReservationCriteria | null>(restore());

  save(criteria: ReservationCriteria): void {
    this.criteria.set(criteria);
    sessionStorage.setItem(storageKey, JSON.stringify(criteria));
  }

  // Después de reservar se empieza de cero
  clear(): void {
    this.criteria.set(null);
    sessionStorage.removeItem(storageKey);
  }
}

// Lo guardado puede ser de otro día: una fecha pasada se cambia por hoy
function restore(): ReservationCriteria | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    if (!saved || !Number.isInteger(saved.partySize) || saved.partySize < 1) return null;
    const today = todayInputValue();
    return {
      partySize: saved.partySize,
      date: typeof saved.date === 'string' && saved.date >= today ? saved.date : today,
      zone: ['Interior', 'Terraza'].includes(saved.zone) ? saved.zone : '',
    };
  } catch {
    return null;
  }
}
