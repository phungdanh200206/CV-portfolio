import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages phục vụ site tại /CV-portfolio/ (dev: http://localhost:5173/CV-portfolio/)
export default defineConfig({
  base: '/CV-portfolio/',
  plugins: [react()],
})
