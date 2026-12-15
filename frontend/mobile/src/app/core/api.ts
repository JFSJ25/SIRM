import { Capacitor } from '@capacitor/core';

// Dirección del PC donde corre api-mobile (puerto 3001), vista desde el teléfono.
// Lo normal es probar con el teléfono conectado por USB y, en el PC, el comando
// "adb reverse tcp:3001 tcp:3001": así el 3001 del teléfono es el 3001 del PC y
// sirve en cualquier red. Hay que repetirlo cada vez que se conecta el cable.
// Sin cable se pone aquí otra dirección: '10.0.2.2' en el emulador de Android o
// la IP del PC en la Wi-Fi (la da "ipconfig") para un teléfono en la misma red.
// En el navegador (npm start, puerto 8100) se usa localhost y esto no se aplica.
const servidor = 'localhost';
// const servidor = '10.0.2.2'; // Emulador Android Studio
// const servidor = '192.168.100.95'; // Wifi (ipconfig)

export const apiUrl = Capacitor.isNativePlatform()
  ? `http://${servidor}:3001/api`
  : 'http://localhost:3001/api';
