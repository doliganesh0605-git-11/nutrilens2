import path from 'node:path'
import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().min(1).default('127.0.0.1'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://127.0.0.1:5173'),
  DB_PATH: z.string().default(path.resolve(__dirname, '../../nutrilens.sqlite')),
  OPEN_FOOD_FACTS_BASE_URL: z
    .string()
    .url()
    .default('https://world.openfoodfacts.org/api/v2/product'),
  BARCODE_CACHE_TTL_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  BARCODE_TIMEOUT_MS: z.coerce.number().int().positive().default(5000)
})

const parsed = envSchema.safeParse(process.env)
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = {
  ...parsed.data,
  corsOriginList: parsed.data.CORS_ORIGINS.split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
}
