import type { DatabaseSync } from 'node:sqlite'
import type { SwapLog, SwapStats } from '../../../shared/types'

export class SwapLogRepository {
  constructor(private readonly db: DatabaseSync) {}

  findAllByUser(userId: string): SwapLog[] {
    return this.db
      .prepare(
        `
      SELECT
        l.id, l.user_id, l.original_snack_id, l.alternative_snack_id, l.created_at,
        o.name AS original_name, a.name AS alternative_name,
        o.calories AS original_calories, a.calories AS alternative_calories,
        o.sugar AS original_sugar, a.sugar AS alternative_sugar,
        o.sodium AS original_sodium, a.sodium AS alternative_sodium,
        o.protein AS original_protein, a.protein AS alternative_protein,
        o.saturated_fat AS original_saturated_fat, a.saturated_fat AS alternative_saturated_fat
      FROM swap_logs l
      JOIN snacks o ON o.id = l.original_snack_id
      JOIN snacks a ON a.id = l.alternative_snack_id
      WHERE l.user_id = ?
      ORDER BY l.created_at DESC, l.id DESC
    `
      )
      .all(userId) as unknown as SwapLog[]
  }

  create(userId: string, originalSnackId: number, alternativeSnackId: number): number {
    const result = this.db
      .prepare(
        'INSERT INTO swap_logs (user_id, original_snack_id, alternative_snack_id) VALUES (?, ?, ?)'
      )
      .run(userId, originalSnackId, alternativeSnackId)
    return Number(result.lastInsertRowid)
  }

  findRecentDuplicate(userId: string, originalSnackId: number, alternativeSnackId: number): boolean {
    const row = this.db
      .prepare(
        `
      SELECT id FROM swap_logs
      WHERE user_id = ? AND original_snack_id = ? AND alternative_snack_id = ?
        AND datetime(created_at) >= datetime('now', '-1 minute')
      LIMIT 1
    `
      )
      .get(userId, originalSnackId, alternativeSnackId)
    return Boolean(row)
  }

  deleteById(id: number, userId: string): boolean {
    const result = this.db
      .prepare('DELETE FROM swap_logs WHERE id = ? AND user_id = ?')
      .run(id, userId)
    return result.changes > 0
  }

  getStatsByUser(userId: string): SwapStats {
    const activity = this.findAllByUser(userId)
    const totals = activity.reduce(
      (acc, row) => ({
        calories: acc.calories + (row.original_calories - row.alternative_calories),
        sugar: acc.sugar + (row.original_sugar - row.alternative_sugar),
        sodium: acc.sodium + (row.original_sodium - row.alternative_sodium),
        protein: acc.protein + (row.alternative_protein - row.original_protein),
        saturated_fat: acc.saturated_fat + (row.original_saturated_fat - row.alternative_saturated_fat)
      }),
      { calories: 0, sugar: 0, sodium: 0, protein: 0, saturated_fat: 0 }
    )

    return {
      total: activity.length,
      calories: Math.round(totals.calories * 10) / 10,
      sugar: Math.round(totals.sugar * 10) / 10,
      sodium: Math.round(totals.sodium * 10) / 10,
      protein: Math.round(totals.protein * 10) / 10,
      saturated_fat: Math.round(totals.saturated_fat * 10) / 10,
      activity
    }
  }
}
