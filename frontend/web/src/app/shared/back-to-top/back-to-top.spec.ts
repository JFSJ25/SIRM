import { TestBed } from '@angular/core/testing';
import { BackToTop } from './back-to-top';

describe('BackToTop', () => {
  afterEach(() => vi.restoreAllMocks());

  it('aparece al bajar más de una pantalla y vuelve arriba', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const fixture = TestBed.createComponent(BackToTop);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('button')).toBeNull();

    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(window.innerHeight + 1);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    page.querySelector('button')!.click();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  });
});
