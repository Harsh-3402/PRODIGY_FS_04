import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // Remove the trailing slash
        changeOrigin: true,                            // MUST be true for Render/Heroku
        secure: true,                                  // Set to true since you're using HTTPS
      }
    }
  },
})