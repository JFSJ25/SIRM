import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactPage } from './contact-page';

describe('ContactPage', () => {
  it('confirms the message on screen and empties the form, without sending anything', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ContactPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const form = page.querySelector('form') as HTMLFormElement;
    const name = page.querySelector('#nombre') as HTMLInputElement;
    name.value = 'Gabriela Torres';

    expect(page.querySelector('.alert-success')).toBeNull();
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(page.querySelector('.alert-success')?.textContent).toContain(
      'Tu mensaje ha sido enviado',
    );
    expect(name.value).toBe('');
  });
});
