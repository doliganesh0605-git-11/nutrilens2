import type { Request, Response } from 'express'
import type { SnackRepository } from '../repositories/snackRepository'
import type { SwapLogRepository } from '../repositories/swapLogRepository'
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors'

export class SwapController {
  constructor(
    private readonly swapRepo: SwapLogRepository,
    private readonly snackRepo: SnackRepository
  ) {}

  getLogs = (_req: Request, res: Response): void => {
    const userId = String(res.locals.userId || 'anonymous')
    res.json({
      success: true,
      data: this.swapRepo.findAllByUser(userId)
    })
  }

  getStats = (_req: Request, res: Response): void => {
    const userId = String(res.locals.userId || 'anonymous')
    res.json({
      success: true,
      data: this.swapRepo.getStatsByUser(userId)
    })
  }

  createLog = (req: Request, res: Response): void => {
    const userId = String(res.locals.userId || 'anonymous')
    const { original_snack_id, alternative_snack_id } = req.body as {
      original_snack_id: number
      alternative_snack_id: number
    }

    if (original_snack_id === alternative_snack_id) {
      throw new BadRequestError('Original and alternative snacks must be different')
    }

    const original = this.snackRepo.findById(original_snack_id)
    const alternative = this.snackRepo.findById(alternative_snack_id)
    if (!original || !alternative) {
      throw new NotFoundError('One or both snacks were not found')
    }

    if (this.swapRepo.findRecentDuplicate(userId, original_snack_id, alternative_snack_id)) {
      throw new ConflictError('This exact swap was just logged a moment ago')
    }

    const negativeSavingsWarning =
      alternative.calories > original.calories
        ? `Note: ${alternative.name} has ${Math.round(alternative.calories - original.calories)} more kcal than ${original.name}, so it will not count as calorie savings.`
        : null

    const id = this.swapRepo.create(userId, original_snack_id, alternative_snack_id)
    res.status(201).json({
      success: true,
      data: {
        id,
        message: 'Swap logged successfully',
        warning: negativeSavingsWarning
      }
    })
  }

  deleteLog = (req: Request, res: Response): void => {
    const userId = String(res.locals.userId || 'anonymous')
    const id = Number(req.params.id)
    const deleted = this.swapRepo.deleteById(id, userId)
    if (!deleted) {
      throw new NotFoundError(`Swap log with id ${id} not found`)
    }
    res.status(204).send()
  }
}
