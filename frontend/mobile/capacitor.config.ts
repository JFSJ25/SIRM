import type { CapacitorConfig } from '@capacitor/cli';

// Configuración de la app Android (Capacitor). webDir es la carpeta que genera "npm run build".
// cleartext permite HTTP sin cifrar: api-mobile corre en el PC sin certificado y, desde
// Android 9, el WebView bloquea HTTP salvo que se autorice.
const config: CapacitorConfig = {
  appId: 'ec.sirm.app',
  appName: 'Hermos Restobar',
  webDir: 'dist/mobile/browser',
  server: {
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
