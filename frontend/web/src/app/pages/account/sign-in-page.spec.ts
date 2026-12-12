import { describe, expect, it } from 'vitest';
import { getPostLoginUrl } from './sign-in-page';

describe('getPostLoginUrl', () => {
  it('returns administrators to their requested admin page', () => {
    expect(getPostLoginUrl('administrador', '/admin/mesas?zona=Interior')).toBe(
      '/admin/mesas?zona=Interior',
    );
    expect(getPostLoginUrl('administrador', '/personal/nueva')).toBe('/personal/nueva');
  });

  it('defaults administrators to the admin dashboard', () => {
    expect(getPostLoginUrl('administrador', null)).toBe('/admin');
  });

  it('returns customers to the requested customer page', () => {
    expect(getPostLoginUrl('cliente', '/reservar?fecha=2026-10-26')).toBe(
      '/reservar?fecha=2026-10-26',
    );
    expect(getPostLoginUrl('cliente', '/perfil')).toBe('/perfil');
    expect(getPostLoginUrl('cliente', '/notificaciones')).toBe('/notificaciones');
  });

  it('defaults customers to their reservation history', () => {
    expect(getPostLoginUrl('cliente', null)).toBe('/mis-reservas');
  });

  it('sends staff to the reservations of the day', () => {
    expect(getPostLoginUrl('personal', null)).toBe('/personal');
    expect(getPostLoginUrl('personal', '/personal/nueva')).toBe('/personal/nueva');
    expect(getPostLoginUrl('personal', '/admin')).toBe('/personal');
  });

  it('does not return a user to a page outside their role or to an external URL', () => {
    expect(getPostLoginUrl('cliente', '/admin')).toBe('/mis-reservas');
    expect(getPostLoginUrl('cliente', '/personal')).toBe('/mis-reservas');
    expect(getPostLoginUrl('administrador', '//example.com')).toBe('/admin');
  });
});
