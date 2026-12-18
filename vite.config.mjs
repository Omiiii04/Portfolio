import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js$/, priority: 10 },
            { name: 'three', test: /[\\/]three[\\/]build[\\/]/ },
          ],
        },
      },
    },
  },
})
