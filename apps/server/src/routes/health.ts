import { Hono } from 'hono'

export function createHealthRoutes() {
  const router = new Hono()

  router.get('/', (c) =>
    c.json({
      ok: true,
    }),
  )

  return router
}
