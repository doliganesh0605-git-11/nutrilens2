import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { env } from '../config/env'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export const helmetMiddleware = helmet({
  contentSecurityPolicy: false // API server; frontend serves its own CSP
})

export const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow same-origin / server-to-server / test requests without Origin header
    if (!origin || env.corsOriginList.includes(origin)) {
      callback(null, true)
      return
    }
    callback(new Error(`Origin ${origin} not allowed by CORS`))
  },
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-User-Id']
})

export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'test' ? 1000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later.'
      }
    })
  }
})

export const strictRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.NODE_ENV === 'test' ? 200 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Rate limit exceeded for this endpoint. Please wait a minute.'
      }
    })
  }
})

export function attachUserId(req: Request, res: Response, next: NextFunction): void {
  const headerId = req.header('X-User-Id')?.trim()
  res.locals.userId = headerId && UUID_REGEX.test(headerId) ? headerId : 'anonymous'
  next()
}

export function staticCacheHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'public, max-age=300')
  next()
}
