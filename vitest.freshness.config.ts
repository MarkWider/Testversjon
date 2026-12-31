import { defineConfig } from 'vitest/config'

// `pnpm check:facts`: is there newer data than the stored short facts?
export default defineConfig({
  test: { include: ['src/**/*.fresh.ts'] },
})
