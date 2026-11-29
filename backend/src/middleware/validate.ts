import type { NextFunction, Request, Response } from 'express'
import { z, type ZodSchema } from 'zod'
import { SNACK_CATEGORIES, SORT_OPTIONS } from '../config/constants'
import { BadRequestError } from '../utils/errors'
import { sanitizeText } from '../utils/sanitize'

interface ValidationSchemas {
  params?: ZodSchema
  query?: ZodSchema
  body?: ZodSchema
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        const parsed = schemas.params.safeParse(req.params)
        if (!parsed.success) {
          throw new BadRequestError('Invalid URL parameters', parsed.error.flatten().fieldErrors)
        }
        req.params = parsed.data as Record<string, string>
      }
      if (schemas.query) {
        const parsed = schemas.query.safeParse(req.query)
        if (!parsed.success) {
          throw new BadRequestError('Invalid query parameters', parsed.error.flatten().fieldErrors)
        }
        res.locals.validatedQuery = parsed.data
      }
      if (schemas.body) {
        const parsed = schemas.body.safeParse(req.body)
        if (!parsed.success) {
          throw new BadRequestError('Invalid request body', parsed.error.flatten().fieldErrors)
        }
        req.body = parsed.data
      }
      next()
    } catch (err) {
      next(err)
    }
  }
}

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID must be a positive integer')
})

export const snackListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  q: z
    .string()
    .max(100)
    .transform(val => sanitizeText(val))
    .optional(),
  category: z.enum(['All Snacks', ...SNACK_CATEGORIES]).optional(),
  grade: z.enum(['A', 'B', 'C', 'D', 'E']).optional(),
  sort: z.enum(SORT_OPTIONS).default('name')
})

export const compareQuerySchema = z.object({
  a: z.coerce.number().int().positive('Snack A ID must be a positive integer'),
  b: z.coerce.number().int().positive('Snack B ID must be a positive integer')
})

export const createSwapLogSchema = z.object({
  original_snack_id: z.coerce.number().int().positive(),
  alternative_snack_id: z.coerce.number().int().positive()
})

export const challengeProgressSchema = z.object({
  day: z.coerce.number().int().min(1).max(7),
  completed: z.boolean()
})

export const barcodeParamSchema = z.object({
  code: z.string().trim().regex(/^\d{8,14}$/, 'Barcode must be 8 to 14 digits')
})
