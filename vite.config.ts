import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` → dist/ (multi-file). `npm run build:single` → one self-contained index.html.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  build: { chunkSizeWarningLimit: 3000, assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096, outDir: mode === 'single' ? 'dist-single' : 'dist' },
}))
