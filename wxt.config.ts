
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],

  manifest: {
    name: 'وقت‌نگار',
    description: 'داشبورد شخصی برای مدیریت زمان، کارها و عادت‌ها',

    icons: {
      16: 'icons/vaghtnegar-16.png',
      32: 'icons/vaghtnegar-32.png',
      48: 'icons/vaghtnegar-48.png',
      128: 'icons/vaghtnegar-128.png',
    },

    action: {
      default_icon: {
        16: 'icons/vaghtnegar-16.png',
        32: 'icons/vaghtnegar-32.png',
        48: 'icons/vaghtnegar-48.png',
        128: 'icons/vaghtnegar-128.png',
      },
    },

    browser_specific_settings: {
      gecko: {
        id: '@vaghtnegar-browser-widget',
        strict_min_version: '140.0',
        data_collection_permissions: {
          required: ['locationInfo', 'searchTerms'],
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
