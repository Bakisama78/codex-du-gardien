import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Seules les variables préfixées VITE_ sont exposées au navigateur : la clé Bungie ne l'est jamais.
  envPrefix: 'VITE_',
});
