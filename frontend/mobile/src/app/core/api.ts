import { Capacitor } from '@capacitor/core';

// Dirección del PC donde corre api-mobile (puerto 3001), vista desde el teléfono:
//  - '10.0.2.2' es el "localhost" del PC para el emulador de Android.
//  - En un teléfono real hay que poner la IP del PC en la red Wi-Fi (la da
//    "ipconfig"); cambia si el router reparte otra, así que conviene revisarla.
// En el navegador (npm start, puerto 8100) se usa localhost y esto no se aplica.
const servidor = '192.168.100.95';

export const apiUrl = Capacitor.isNativePlatform()
  ? `http://${servidor}:3001/api`
  : 'http://localhost:3001/api';
