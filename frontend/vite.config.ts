import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'production' ? '/pets_duoc/' : '/',
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:3002',
    },
  },
}))
