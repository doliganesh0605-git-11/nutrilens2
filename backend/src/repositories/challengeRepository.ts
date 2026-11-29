import type { DatabaseSync } from 'node:sqlite'
import type { ChallengeProgress, SnackHack } from '../../../shared/types'

export class ChallengeRepository {
  constructor(private readonly db: DatabaseSync) {}

  getProgress(userId: string): ChallengeProgress[] {
    // Ensure 7 rows exist for this user
    const insert = this.db.prepare(
      'INSERT OR IGNORE INTO challenge_progress (user_id, day, completed, completed_at) VALUES (?, ?, 0, NULL)'
    )
    for (let day = 1; day <= 7; day++) {
      insert.run(userId, day)
    }

    const rows = this.db
      .prepare('SELECT day, completed, completed_at FROM challenge_progress WHERE user_id = ? ORDER BY day ASC')
      .all(userId) as Array<{ day: number; completed: number; completed_at: string | null }>

    return rows.map(r => ({
      day: r.day,
      completed: Boolean(r.completed),
      completed_at: r.completed_at
    }))
  }

  setDayProgress(userId: string, day: number, completed: boolean): ChallengeProgress {
    const completedAt = completed ? new Date().toISOString() : null
    this.db
      .prepare(
        `
      INSERT INTO challenge_progress (user_id, day, completed, completed_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, day) DO UPDATE SET
        completed = excluded.completed,
        completed_at = excluded.completed_at
    `
      )
      .run(userId, day, completed ? 1 : 0, completedAt)

    return { day, completed, completed_at: completedAt }
  }

  getAllHacks(): SnackHack[] {
    return this.db.prepare('SELECT * FROM snack_hacks ORDER BY id ASC').all() as unknown as SnackHack[]
  }
}
