export type ZonePreference = 'Cualquier zona' | 'Interior' | 'Terraza';

export interface ReservationCriteria {
  date: string;
  partySize: number;
  zone: ZonePreference;
}

export interface GuestDetails {
  name: string;
  email: string;
  phone: string;
  notes: string;
}
