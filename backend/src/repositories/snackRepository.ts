import type { DatabaseSync } from 'node:sqlite'
import type { NutriGrade, PaginatedResponse, Snack, SnackCategory } from '../../../shared/types'
import { PAGINATION, type SortOption } from '../config/constants'
import type { SwapRuleRecord } from '../services/swapRecommender'

interface SnackRow {
  id: number
  name: string
  category: SnackCategory
  description: string
  image_url: string
  calories: number
  protein: number
  carbohydrates: number
  total_fat: number
  saturated_fat: number
  sugar: number
  fiber: number
  sodium: number
  fruit_veg_pct: number
  is_beverage: number
  is_junk: number
  grade: NutriGrade
  serving_size: string
  standard_serving_label: string
  standard_serving_grams: number
  texture_tags: string
  flavor_tags: string
  ingredients: string
}

function parseJsonArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function mapRowToSnack(row: SnackRow): Snack {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    image_url: row.image_url,
    calories: row.calories,
    protein: row.protein,
    carbohydrates: row.carbohydrates,
    total_fat: row.total_fat,
    saturated_fat: row.saturated_fat,
    sugar: row.sugar,
    fiber: row.fiber,
    sodium: row.sodium,
    fruit_veg_pct: row.fruit_veg_pct,
    is_beverage: Boolean(row.is_beverage),
    is_junk: Boolean(row.is_junk),
    serving_size: row.serving_size,
    standard_serving_label: row.standard_serving_label,
    standard_serving_grams: row.standard_serving_grams,
    texture_tags: parseJsonArray(row.texture_tags),
    flavor_tags: parseJsonArray(row.flavor_tags),
    ingredients: row.ingredients
  }
}

export interface SnackQueryOptions {
  page?: number
  limit?: number
  q?: string
  category?: SnackCategory | 'All Snacks'
  grade?: NutriGrade
  sort?: SortOption
}

export class SnackRepository {
  constructor(private readonly db: DatabaseSync) {}

  findAllPaginated(options: SnackQueryOptions): PaginatedResponse<Snack> {
    const page = Math.max(1, options.page ?? PAGINATION.DEFAULT_PAGE)
    const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, options.limit ?? PAGINATION.DEFAULT_LIMIT))
    const offset = (page - 1) * limit

    const conditions: string[] = []
    const params: Array<string | number> = []

    if (options.q && options.q.trim().length > 0) {
      conditions.push('(lower(name) LIKE lower(?) OR lower(description) LIKE lower(?) OR lower(ingredients) LIKE lower(?))')
      const term = `%${options.q.trim()}%`
      params.push(term, term, term)
    }

    if (options.category && options.category !== 'All Snacks') {
      conditions.push('category = ?')
      params.push(options.category)
    }

    if (options.grade) {
      conditions.push('grade = ?')
      params.push(options.grade)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    let orderClause = 'ORDER BY name ASC'
    if (options.sort === 'calories') orderClause = 'ORDER BY calories ASC, name ASC'
    else if (options.sort === 'protein') orderClause = 'ORDER BY protein DESC, name ASC'
    else if (options.sort === 'health') orderClause = 'ORDER BY grade ASC, calories ASC, name ASC'

    const countRow = this.db
      .prepare(`SELECT COUNT(*) AS total FROM snacks ${whereClause}`)
      .get(...params) as { total: number }

    const rows = this.db
      .prepare(`SELECT * FROM snacks ${whereClause} ${orderClause} LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as unknown as SnackRow[]

    const total = countRow.total
    return {
      data: rows.map(mapRowToSnack),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  }

  findAll(): Snack[] {
    const rows = this.db.prepare('SELECT * FROM snacks ORDER BY name ASC').all() as unknown as SnackRow[]
    return rows.map(mapRowToSnack)
  }

  findById(id: number): Snack | null {
    const row = this.db.prepare('SELECT * FROM snacks WHERE id = ?').get(id) as unknown as SnackRow | undefined
    return row ? mapRowToSnack(row) : null
  }

  findCategories(): string[] {
    const rows = this.db
      .prepare('SELECT DISTINCT category FROM snacks ORDER BY category ASC')
      .all() as Array<{ category: string }>
    return rows.map(r => r.category)
  }

  findSwapRulesForSnack(snackId: number): SwapRuleRecord[] {
    const rows = this.db
      .prepare('SELECT from_snack_id, to_snack_id, shared_tags, priority FROM swap_rules WHERE from_snack_id = ?')
      .all(snackId) as Array<{
      from_snack_id: number
      to_snack_id: number
      shared_tags: string
      priority: number
    }>
    return rows.map(row => ({
      from_snack_id: row.from_snack_id,
      to_snack_id: row.to_snack_id,
      shared_tags: parseJsonArray(row.shared_tags),
      priority: row.priority
    }))
  }
}
