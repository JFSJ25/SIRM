import { describe, expect, it } from 'vitest';
import { getPostLoginUrl } from './sign-in-page';

describe('getPostLoginUrl', () => {
  it('returns administrators to their requested admin page', () => {
    expect(getPostLoginUrl('administrador', '/admin/reservas?estado=pendiente')).toBe(
      '/admin/reservas?estado=pendiente',
    );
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

  it('does not return a user to a page outside their role or to an external URL', () => {
    expect(getPostLoginUrl('cliente', '/admin')).toBe('/mis-reservas');
    expect(getPostLoginUrl('administrador', '//example.com')).toBe('/admin');
  });
});
