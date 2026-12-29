import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Les balises passent par src/jsx, qui pose les espaces insécables du français dans tous les textes.
  plugins: [react({ jsxImportSource: '@codex/jsx' }), tailwindcss()],
  resolve: { alias: { '@codex/jsx': fileURLToPath(new URL('./src/jsx', import.meta.url)) } },
  // Seules les variables préfixées VITE_ sont exposées au navigateur : la clé Bungie ne l'est jamais.
  envPrefix: 'VITE_',
});
