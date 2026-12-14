import { defineConfig } from 'vitest/config'
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'

// Tests run inside the real Workers runtime with a fresh local D1 database.
export default defineConfig(async () => {
  const migrations = await readD1Migrations('./migrations')
  return {
    plugins: [
      cloudflareTest({
        wrangler: { configPath: './wrangler.jsonc' },
        miniflare: {
          bindings: { TEST_MIGRATIONS: migrations, EDITOR_EMAILS: 'editor@example.com', DEV_LOGIN: 'true', MAIL_FROM: '' },
        },
      }),
    ],
    test: { include: ['test/**/*.test.js'], setupFiles: ['./test/setup.js'] },
  }
})
