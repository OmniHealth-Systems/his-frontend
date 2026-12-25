import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';

/**
 * Configuración Vite EXCLUSIVA para el harness visual aislado (M25-A05).
 * Uso: npx vite --config vite.harness.config.js --port 5178
 * NO usar para builds de producción.
 */
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    port: 5178,
    host: '127.0.0.1',
  },
  resolve: {
    alias: {
      '@auth0/auth0-react': fileURLToPath(
        new URL('./tests/harness/auth0Mock.jsx', import.meta.url),
      ),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@/public': fileURLToPath(new URL('./public', import.meta.url)),
      '@/presentation': fileURLToPath(new URL('./src/presentation', import.meta.url)),
      '@/infrastructure': fileURLToPath(new URL('./src/infrastructure', import.meta.url)),
      '@/infraestructure': fileURLToPath(new URL('./src/infrastructure', import.meta.url)),
      '@/assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
    },
  },
});
