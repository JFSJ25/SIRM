import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AdminApiService } from '../../../core/admin/admin-api.service';
import type { AdminReservation } from '../admin.models';
import { AdminReservationsPage } from './admin-reservations-page';

describe('AdminReservationsPage', () => {
  const reservations = signal<AdminReservation[]>([
    {
      id: '11',
      code: 'RES-00011',
      guestName: 'Camila Torres',
      email: '',
      phone: '0991234567',
      date: '2026-10-25',
      time: '19:00',
      guests: 2,
      tableNumber: 1,
      zone: 'Interior',
      status: 'confirmada',
      origin: 'cliente',
    },
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminReservationsPage],
      providers: [
        {
          provide: AdminApiService,
          useValue: {
            reservations,
            loadingReservations: signal(false),
            loadReservations: vi.fn().mockResolvedValue(undefined),
            updateReservationStatus: vi.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compileComponents();
  });

  it('leaves no-show eligibility to the server', () => {
    const fixture = TestBed.createComponent(AdminReservationsPage);
    fixture.detectChanges();
    const selector = fixture.nativeElement.querySelector('#status-11') as HTMLSelectElement;
    const noShowOption = selector.querySelector('option[value="no_asistio"]') as HTMLOptionElement;

    expect(noShowOption.disabled).toBe(false);
  });

  it('filters reservations by guest name', () => {
    const fixture = TestBed.createComponent(AdminReservationsPage);
    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector('#filter-search') as HTMLInputElement;
    search.value = 'Camila Torres';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('tbody')?.textContent).toContain('Camila Torres');
  });
});
