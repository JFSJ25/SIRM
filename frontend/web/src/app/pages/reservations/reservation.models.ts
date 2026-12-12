export interface ReservationCriteria {
  date: string;
  partySize: number;
  zone: string; // vacío: sin preferencia
}

// Lo que el cliente elige: la búsqueda más una de las horas ofrecidas
export interface SelectedSlot extends ReservationCriteria {
  time: string;
}
