import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development, any request starting with /api is forwarded to the
// Express server, so the React code can call "/api/..." without worrying
// about ports or CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
});
