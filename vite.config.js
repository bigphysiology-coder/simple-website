import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import seoPlugin from './scripts/vite-plugin-seo.mjs'
import adminPlugin from './scripts/vite-plugin-admin.mjs'

export default defineConfig({
  plugins: [react(), tailwindcss(), seoPlugin(), adminPlugin()],
})
