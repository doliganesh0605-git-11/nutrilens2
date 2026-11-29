import type { Request, Response } from 'express'
import type { ChallengeTask } from '../../../shared/types'
import type { ChallengeRepository } from '../repositories/challengeRepository'

const CHALLENGE_TASKS: ChallengeTask[] = [
  { day: 1, title: 'Try a naturally sweet fruit swap', description: 'Replace a candy or pastry with fresh fruit or Fruit Chaat.' },
  { day: 2, title: 'Choose a roasted savory snack', description: 'Swap fried chips for Roasted Salted Makhana or Roasted Chana.' },
  { day: 3, title: 'Ditch the sugary drink', description: 'Trade soda or packaged juice for Sparkling Lemon Water or Iced Green Tea.' },
  { day: 4, title: 'Add a protein-rich snack', description: 'Pick Greek Yogurt & Fruit or Sprouts Chaat to stay full longer.' },
  { day: 5, title: 'Go whole-food for afternoon cravings', description: 'Choose a Fresh Apple, Almonds & Walnuts, or Hummus & Carrot Sticks.' },
  { day: 6, title: 'Pick a low-sodium crunch', description: 'Swap salty namkeen or bhujia for Air-Popped Popcorn or Baked Khakhra.' },
  { day: 7, title: 'Celebrate a full week of mindful swaps', description: 'Review your 7-day dashboard savings and lock in your favorite swap.' }
]

export class ChallengeController {
  constructor(private readonly challengeRepo: ChallengeRepository) {}

  getTasks = (_req: Request, res: Response): void => {
    res.json({ success: true, data: CHALLENGE_TASKS })
  }

  getProgress = (_req: Request, res: Response): void => {
    const userId = String(res.locals.userId || 'anonymous')
    res.json({
      success: true,
      data: this.challengeRepo.getProgress(userId)
    })
  }

  updateProgress = (req: Request, res: Response): void => {
    const userId = String(res.locals.userId || 'anonymous')
    const { day, completed } = req.body as { day: number; completed: boolean }
    const updated = this.challengeRepo.setDayProgress(userId, day, completed)
    res.json({
      success: true,
      data: updated
    })
  }

  getHacks = (_req: Request, res: Response): void => {
    res.json({
      success: true,
      data: this.challengeRepo.getAllHacks()
    })
  }
}
