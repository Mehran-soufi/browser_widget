
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],

  manifest: {
    name: 'وقت‌نگار',
    description: 'داشبورد شخصی برای مدیریت زمان، کارها و عادت‌ها',

    browser_specific_settings: {
      gecko: {
        id: '@vaghtnegar-browser-widget',
        strict_min_version: '140.0',
        data_collection_permissions: {
          required: ['locationInfo', 'searchTerms', 'browsingActivity'],
        },
      },
    },

    host_permissions: [
      'https://api.open-meteo.com/*',
      'https://geocoding-api.open-meteo.com/*',
      'https://raw.githubusercontent.com/*',
      'https://www.google.com/*',
    ],
  },
});
