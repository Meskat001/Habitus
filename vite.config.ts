import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { VitePWA } from 'vite-plugin-pwa';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'Habitus OS',
    short_name: 'Habitus',
    theme_color: '#0f172a',
    background_color: '#020617',
    display: 'standalone',
    icons: [
      { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/pwa-512.png', sizes: '512x512', type: 'image/png' }
    ]
  }
})],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
