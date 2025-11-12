import { defineConfig } from 'vite';
import { resolve } from 'path';
// @ts-ignore
const angular = require('@analogjs/vite-plugin-angular').default;
import history from 'connect-history-api-fallback';

function spaFallback() {
  return {
    name: 'spa-fallback',
    configureServer(server) {
      server.middlewares.use(history());
    }
  };
}

export default defineConfig({
  plugins: [angular(), spaFallback()],
  server: {
    fs: {
      strict: false,
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
