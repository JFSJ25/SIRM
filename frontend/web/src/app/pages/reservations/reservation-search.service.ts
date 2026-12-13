import { Injectable, signal } from '@angular/core';
import { todayInputValue } from '../../shared/format';
import { ReservationCriteria } from './reservation.models';

const storageKey = 'sirm.reservation-search';

// La última búsqueda del cliente (personas, día y zona). La comparten el inicio y Reservar,
// así se conserva al ingresar, al crear una cuenta o al ir de una página a otra.
// Se guarda en sessionStorage, como la sesión: dura mientras la pestaña esté abierta.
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
