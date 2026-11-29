import type { Request, Response } from 'express'
import type { NutriGrade, SnackCategory } from '../../../shared/types'
import type { SortOption } from '../config/constants'
import type { SnackRepository } from '../repositories/snackRepository'
import { calculateExerciseEquivalency } from '../services/exercise'
import { attachGrade, computeSwapDifference, recommendSwaps } from '../services/swapRecommender'
import { BadRequestError, NotFoundError } from '../utils/errors'

export class SnackController {
  constructor(private readonly snackRepo: SnackRepository) {}

  listSnacks = (_req: Request, res: Response): void => {
    const query = res.locals.validatedQuery as {
      page: number
      limit: number
      q?: string
      category?: SnackCategory | 'All Snacks'
      grade?: NutriGrade
      sort: SortOption
    }

    const result = this.snackRepo.findAllPaginated(query)
    res.json({
      success: true,
      data: {
        ...result,
        data: result.data.map(attachGrade)
      }
    })
  }

  getCategories = (_req: Request, res: Response): void => {
    res.json({
      success: true,
      data: this.snackRepo.findCategories()
    })
  }

  getSnackById = (req: Request, res: Response): void => {
    const id = Number(req.params.id)
    const snack = this.snackRepo.findById(id)
    if (!snack) {
      throw new NotFoundError(`Snack with id ${id} not found`)
    }
    res.json({
      success: true,
      data: attachGrade(snack)
    })
  }

  getSnackSwaps = (req: Request, res: Response): void => {
    const id = Number(req.params.id)
    const snack = this.snackRepo.findById(id)
    if (!snack) {
      throw new NotFoundError(`Snack with id ${id} not found`)
    }
    const allSnacks = this.snackRepo.findAll()
    const rules = this.snackRepo.findSwapRulesForSnack(id)
    const result = recommendSwaps(snack, allSnacks, rules, 3)

    res.json({
      success: true,
      data: result
    })
  }

  getSnackExercise = (req: Request, res: Response): void => {
    const id = Number(req.params.id)
    const snack = this.snackRepo.findById(id)
    if (!snack) {
      throw new NotFoundError(`Snack with id ${id} not found`)
    }
    res.json({
      success: true,
      data: calculateExerciseEquivalency(snack.calories)
    })
  }

  compareSnacks = (_req: Request, res: Response): void => {
    const { a, b } = res.locals.validatedQuery as { a: number; b: number }
    if (a === b) {
      throw new BadRequestError('Cannot compare a snack with itself. Please select two different snacks.')
    }
    const first = this.snackRepo.findById(a)
    const second = this.snackRepo.findById(b)
    if (!first || !second) {
      throw new NotFoundError('One or both snacks were not found')
    }

    const original = attachGrade(first)
    const alternative = attachGrade(second)
    const savings = computeSwapDifference(first, second)

    const summary = `Compared with ${original.name} (Grade ${original.grade}), ${alternative.name} (Grade ${alternative.grade}) has ${
      savings.calories === 0
        ? 'the same calories'
        : savings.calories < 0
          ? `${Math.abs(savings.calories)} fewer kcal`
          : `${savings.calories} more kcal`
    }, ${
      savings.sugar === 0
        ? 'the same sugar'
        : savings.sugar < 0
          ? `${Math.abs(savings.sugar)}g less sugar`
          : `${savings.sugar}g more sugar`
    }, and ${
      savings.protein === 0
        ? 'the same protein'
        : savings.protein > 0
          ? `+${savings.protein}g more protein`
          : `${Math.abs(savings.protein)}g less protein`
    }.`

    res.json({
      success: true,
      data: { original, alternative, savings, summary }
    })
  }
}
