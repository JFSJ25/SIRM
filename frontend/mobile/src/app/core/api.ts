import { Capacitor } from '@capacitor/core';

// Dirección de api-mobile (puerto 3001). En el emulador de Android, 10.0.2.2 es el
// "localhost" del PC: dentro del teléfono, localhost sería el propio teléfono.
// En el navegador (npm start, puerto 8100) se usa localhost directamente.
// Para un teléfono real conectado por Wi-Fi, se cambia por la IP del PC.
export const apiUrl = Capacitor.isNativePlatform()
  ? 'http://10.0.2.2:3001/api'
  : 'http://localhost:3001/api';
