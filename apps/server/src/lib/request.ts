import { HTTPException } from 'hono/http-exception'
import { ZodError, type ZodTypeAny, type output } from 'zod'
import { LocalizedHTTPException } from '@/lib/i18n'

function parseValue<TSchema extends ZodTypeAny>(
  value: unknown,
  schema: TSchema,
  message: string,
): output<TSchema> {
  try {
    return schema.parse(value)
  } catch (error) {
    if (error instanceof ZodError) {
      throw new HTTPException(400, {
        message: error.issues[0]?.message ?? message,
      })
    }

    throw error
  }
}

export async function parseJson<TSchema extends ZodTypeAny>(
  request: Request,
  schema: TSchema,
): Promise<output<TSchema>> {
  const payload = await request.json().catch(() => {
    throw new LocalizedHTTPException(400, 'request.invalidJson')
  })

  return parseValue(payload, schema, 'Invalid request payload')
}

export function parseQuery<TSchema extends ZodTypeAny>(
  query: unknown,
  schema: TSchema,
): output<TSchema> {
  return parseValue(query, schema, 'Invalid query parameters')
}
