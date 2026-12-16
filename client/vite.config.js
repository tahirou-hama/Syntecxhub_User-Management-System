import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  devtools: {
    apply: 'serve',
  },

  plugins: [
    react(),
    tailwindcss(),
  ],

  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    clearMocks: true,
    restoreMocks: true,
  },
});