import { TestBed } from '@angular/core/testing';
import { todayInputValue } from '../../shared/format';
import { ReservationSearchService } from './reservation-search.service';

describe('ReservationSearchService', () => {
  beforeEach(() => sessionStorage.clear());

  it('keeps the search in sessionStorage and forgets it after clearing', () => {
    const criteria = { date: '2099-12-15', partySize: 4, zone: 'Terraza' };
    TestBed.inject(ReservationSearchService).save(criteria);
    expect(JSON.parse(sessionStorage.getItem('sirm.reservation-search')!)).toEqual(criteria);

    TestBed.resetTestingModule();
    const restored = TestBed.inject(ReservationSearchService);
    expect(restored.criteria()).toEqual(criteria);
    restored.clear();
    expect(restored.criteria()).toBeNull();
    expect(sessionStorage.getItem('sirm.reservation-search')).toBeNull();
  });

  it('ignores what it cannot use', () => {
    sessionStorage.setItem('sirm.reservation-search', '{no es json');
    expect(TestBed.inject(ReservationSearchService).criteria()).toBeNull();

    TestBed.resetTestingModule();
    sessionStorage.setItem(
      'sirm.reservation-search',
      JSON.stringify({ date: '2000-01-01', partySize: 3, zone: 'Patio' }),
    );
    expect(TestBed.inject(ReservationSearchService).criteria()).toEqual({
      date: todayInputValue(),
      partySize: 3,
      zone: '',
    });
  });
});
