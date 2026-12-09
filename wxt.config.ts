
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],

  manifest: {
    name: 'وقت‌نگار',
    description: 'داشبورد شخصی برای مدیریت زمان، کارها و عادت‌ها',

    host_permissions: [
      'https://api.open-meteo.com/*',
      'https://geocoding-api.open-meteo.com/*',
      'https://raw.githubusercontent.com/*',
      'https://www.google.com/*',
    ],
  },
});
