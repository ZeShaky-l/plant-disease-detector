import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const backend = 'http://127.0.0.1:8000'
const proxy = Object.fromEntries(
  ['/api', '/health'].map((path) => [path, { target: backend, changeOrigin: true }]),
)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
})
