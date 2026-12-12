import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { todayInputValue } from '../../shared/format';
import { HomePage } from './home-page';

describe('HomePage', () => {
  it('lays one seat per person and sends the choice to the reservation page', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const click = (selector: string) => {
      (page.querySelector(selector) as HTMLElement).click();
      fixture.detectChanges();
    };

    click('[aria-label="Una persona más"]');
    expect(page.querySelector('h1')?.textContent).toContain('Mesa para cinco');
    expect(page.querySelectorAll('.hero-table .seat')).toHaveLength(5);

    click('#zona-terraza');
    click('[type="submit"]');
    expect(navigate).toHaveBeenCalledWith(['/reservar'], {
      queryParams: { personas: 5, fecha: todayInputValue(), zona: 'Terraza' },
    });
  });
});
