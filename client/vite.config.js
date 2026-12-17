import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Any request to /api/... is forwarded to the Express server,
    // so the React code can call "/api/products" without a full URL.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
