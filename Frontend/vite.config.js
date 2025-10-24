import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // <- import this
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react() // now it works
  ],
})

