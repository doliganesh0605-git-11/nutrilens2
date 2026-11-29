import { Router } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { BarcodeController } from '../../controllers/barcodeController'
import { ChallengeController } from '../../controllers/challengeController'
import { SnackController } from '../../controllers/snackController'
import { SwapController } from '../../controllers/swapController'
import { staticCacheHeaders, strictRateLimiter } from '../../middleware/security'
import {
  barcodeParamSchema,
  challengeProgressSchema,
  compareQuerySchema,
  createSwapLogSchema,
  idParamSchema,
  snackListQuerySchema,
  validate
} from '../../middleware/validate'
import { ChallengeRepository } from '../../repositories/challengeRepository'
import { SnackRepository } from '../../repositories/snackRepository'
import { SwapLogRepository } from '../../repositories/swapLogRepository'

export function createV1Router(db: DatabaseSync): Router {
  const router = Router()

  const snackRepo = new SnackRepository(db)
  const swapRepo = new SwapLogRepository(db)
  const challengeRepo = new ChallengeRepository(db)

  const snackCtrl = new SnackController(snackRepo)
  const swapCtrl = new SwapController(swapRepo, snackRepo)
  const challengeCtrl = new ChallengeController(challengeRepo)
  const barcodeCtrl = new BarcodeController()

  router.get('/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
      }
    })
  })

  // Snacks
  router.get('/snacks', staticCacheHeaders, validate({ query: snackListQuerySchema }), snackCtrl.listSnacks)
  router.get('/snacks/categories', staticCacheHeaders, snackCtrl.getCategories)
  router.get('/snacks/:id', staticCacheHeaders, validate({ params: idParamSchema }), snackCtrl.getSnackById)
  router.get('/snacks/:id/swaps', staticCacheHeaders, validate({ params: idParamSchema }), snackCtrl.getSnackSwaps)
  router.get('/snacks/:id/exercise', staticCacheHeaders, validate({ params: idParamSchema }), snackCtrl.getSnackExercise)

  // Compare
  router.get('/compare', staticCacheHeaders, validate({ query: compareQuerySchema }), snackCtrl.compareSnacks)

  // Swap Logs & Stats
  router.get('/swaps/logs', swapCtrl.getLogs)
  router.get('/swaps/stats', swapCtrl.getStats)
  router.post('/swaps/logs', strictRateLimiter, validate({ body: createSwapLogSchema }), swapCtrl.createLog)
  router.delete('/swaps/logs/:id', validate({ params: idParamSchema }), swapCtrl.deleteLog)

  // Challenges & Hostel Hacks
  router.get('/challenges', staticCacheHeaders, challengeCtrl.getTasks)
  router.get('/challenges/progress', challengeCtrl.getProgress)
  router.post('/challenges/progress', strictRateLimiter, validate({ body: challengeProgressSchema }), challengeCtrl.updateProgress)
  router.get('/snack-hacks', staticCacheHeaders, challengeCtrl.getHacks)

  // Barcode (Open Food Facts)
  router.get('/barcode/:code', strictRateLimiter, validate({ params: barcodeParamSchema }), (req, res, next) => {
    void barcodeCtrl.lookup(req, res).catch(next)
  })

  return router
}
