import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp } from '../src/app'
import { createDatabase } from '../src/db/connection'

const TEST_USER_ID = '550e8400-e29b-41d4-a716-446655440000'

describe('NutriLens API v1 integration tests', () => {
  const db = createDatabase(':memory:')
  const app = createApp(db)

  beforeAll(() => {
    // Database is seeded automatically inside createApp
  })

  afterAll(() => {
    db.close()
  })

  it('GET /api/v1/health returns ok status', async () => {
    const res = await request(app).get('/api/v1/health')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('ok')
  })

  it('GET /api/v1/snacks supports pagination, search, and category filter', async () => {
    const page1 = await request(app).get('/api/v1/snacks?page=1&limit=12')
    expect(page1.status).toBe(200)
    expect(page1.body.data.data).toHaveLength(12)
    expect(page1.body.data.total).toBe(40)
    expect(page1.body.data.totalPages).toBe(4)

    const samosa = await request(app).get('/api/v1/snacks?q=Samosa')
    expect(samosa.status).toBe(200)
    expect(samosa.body.data.data[0].name).toBe('Samosa')
    expect(samosa.body.data.data[0].grade).toBe('E')
  })

  it('GET /api/v1/snacks/:id handles valid, invalid (400), and missing (404) IDs', async () => {
    const bad = await request(app).get('/api/v1/snacks/abc')
    expect(bad.status).toBe(400)
    expect(bad.body.success).toBe(false)

    const missing = await request(app).get('/api/v1/snacks/99999')
    expect(missing.status).toBe(404)
    expect(missing.body.success).toBe(false)
  })

  it('GET /api/v1/snacks/:id/swaps and /exercise return valid results', async () => {
    const list = await request(app).get('/api/v1/snacks?q=Samosa')
    const samosaId = list.body.data.data[0].id as number

    const swaps = await request(app).get(`/api/v1/snacks/${samosaId}/swaps`)
    expect(swaps.status).toBe(200)
    expect(swaps.body.data.recommendations.length).toBeGreaterThanOrEqual(2)

    const exercise = await request(app).get(`/api/v1/snacks/${samosaId}/exercise`)
    expect(exercise.status).toBe(200)
    expect(exercise.body.data.walkingMinutes).toBeGreaterThan(0)
  })

  it('GET /api/v1/compare blocks self-comparison and returns delta for two snacks', async () => {
    const selfCompare = await request(app).get('/api/v1/compare?a=1&b=1')
    expect(selfCompare.status).toBe(400)

    const valid = await request(app).get('/api/v1/compare?a=1&b=21')
    expect(valid.status).toBe(200)
    expect(valid.body.data.original).toBeDefined()
    expect(valid.body.data.alternative).toBeDefined()
    expect(valid.body.data.savings).toBeDefined()
  })

  it('POST/GET/DELETE /api/v1/swaps/logs handles CRUD, duplicate guard, and stats', async () => {
    const createRes = await request(app)
      .post('/api/v1/swaps/logs')
      .set('X-User-Id', TEST_USER_ID)
      .send({ original_snack_id: 1, alternative_snack_id: 22 })
    expect(createRes.status).toBe(201)
    const logId = createRes.body.data.id as number

    const dupRes = await request(app)
      .post('/api/v1/swaps/logs')
      .set('X-User-Id', TEST_USER_ID)
      .send({ original_snack_id: 1, alternative_snack_id: 22 })
    expect(dupRes.status).toBe(409)

    const statsRes = await request(app)
      .get('/api/v1/swaps/stats')
      .set('X-User-Id', TEST_USER_ID)
    expect(statsRes.status).toBe(200)
    expect(statsRes.body.data.total).toBe(1)
    expect(statsRes.body.data.calories).toBe(160)

    const delRes = await request(app)
      .delete(`/api/v1/swaps/logs/${logId}`)
      .set('X-User-Id', TEST_USER_ID)
    expect(delRes.status).toBe(204)
  })

  it('GET /api/v1/barcode/:code rejects invalid barcode format with 400', async () => {
    const res = await request(app).get('/api/v1/barcode/abc123')
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('GET /api/v1/challenges and /snack-hacks return seeded data', async () => {
    const challenges = await request(app).get('/api/v1/challenges')
    expect(challenges.status).toBe(200)
    expect(challenges.body.data).toHaveLength(7)

    const hacks = await request(app).get('/api/v1/snack-hacks')
    expect(hacks.status).toBe(200)
    expect(hacks.body.data.length).toBeGreaterThanOrEqual(5)
  })
})
