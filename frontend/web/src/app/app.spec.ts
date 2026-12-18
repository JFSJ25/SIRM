import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the shared navigation and home page', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-site-header')).toBeTruthy();
    expect(compiled.querySelector('.main-nav')?.textContent).not.toContain('Administración');
    expect(compiled.querySelector('.main-nav')?.textContent).not.toContain('Mis reservas');
    expect(compiled.querySelector('app-site-footer')).toBeTruthy();
  });

  it('goes down to the section when the page opens with a direct link', async () => {
    // jsdom no desplaza la página: se anota a qué sección se pidió bajar
    const targets: string[] = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () {
      targets.push(this.id);
    };
    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      await TestBed.inject(Router).navigateByUrl('/menu#costillas');
      await fixture.whenStable();
      expect(targets).toEqual(['costillas']);
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });
});
