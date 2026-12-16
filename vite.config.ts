import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Đường dẫn tương đối: site chạy đúng dù repo tên gì (GitHub Pages phục vụ tại /<tên-repo>/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
