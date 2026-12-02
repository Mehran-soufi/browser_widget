
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],

  manifest: {
    name: 'VaghtNegar',
    description: 'Your personal productivity dashboard',

    host_permissions: [
      'http://localhost/*',
      'https://api.open-meteo.com/*',
    ],
  },
});
