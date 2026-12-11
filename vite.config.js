import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    base: '/tienda-sonido-vivo/',
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/setupTests.js',
      coverage: {
        provider: 'v8',
        reportOnFailure: true,
        include: [
          'src/utils/**',
          'src/dto/**',
          'src/hooks/**',
          'src/services/**',
          'src/components/**',
        ],
        exclude: ['**/*.test.*'],
        reporter: ['text', 'html'],
      },
    },
  }
})