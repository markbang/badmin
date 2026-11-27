import { env } from '@/config/env'
import { createApp } from '@/app'

const app = createApp()

const server = Bun.serve({
  fetch: app.fetch,
  port: env.PORT,
})

console.log(`server listening on ${server.url.href}`)
