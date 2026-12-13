import {defineConfig} from 'vite'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwind()],
  cacheDir: process.env.HUB_TEST_WEB_PORT ? 'node_modules/.vite-smoke' : undefined,
  server: {host: '127.0.0.1', proxy: {'/api': 'http://127.0.0.1:' + Number(process.env.HUB_TEST_API_PORT || 8000)}}
})
