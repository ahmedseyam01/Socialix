import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // Browser APIs (localStorage, window) for the helpers that use them
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
