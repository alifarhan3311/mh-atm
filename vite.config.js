import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const allowedHosts = ['www.smartaccesssolution.com', 'smartaccesssolution.com', '.run.app', 'localhost', '127.0.0.1'];

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { allowedHosts },
  preview: { allowedHosts },
  build: { chunkSizeWarningLimit: 800 },
});
