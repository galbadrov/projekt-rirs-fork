import { defineConfig } from '@playwright/test'

export default defineConfig({
  forbidOnly: true,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3196',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npm start --prefix ../backend',
    env: { PORT: '3196', FRONTEND_DIR: '../frontend/dist' },
    url: 'http://localhost:3196/api/health',
  },
})
