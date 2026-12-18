import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AboutPage } from '../pages/about/about-page';
import { EventsPage } from '../pages/events/events-page';

describe('Photos of the place and the events', () => {
  for (const [name, page] of [
    ['about', AboutPage],
    ['events', EventsPage],
  ] as const) {
    // Las licencias piden citar al autor: un crédito por foto, y cada foto con su texto
    it(`gives each photo of the ${name} page a text and a credit`, () => {
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const fixture = TestBed.createComponent<AboutPage | EventsPage>(page);
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;

      const images = [...element.querySelectorAll('img')];
      expect(images.length).toBeGreaterThan(0);
      expect(images.every((image) => image.alt.length > 0)).toBe(true);
      expect(element.querySelectorAll('app-photo-credits li')).toHaveLength(images.length);
    });
  }
});
