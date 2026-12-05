import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'production' ? '/pets_duoc/' : '/',
  server: {
    proxy: {
      '/api': process.env.PETS_API_TARGET ?? 'http://127.0.0.1:3002',
    },
  },
}))
