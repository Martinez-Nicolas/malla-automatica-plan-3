import { createClient } from '@supabase/supabase-js'
import { expect, it } from 'vitest'
import { accountStore } from './cloudPlan'
import { createEmptyPlan } from '../../domain/entities/AcademicPlan'
import { updateCourseProgress } from '../../application/updateCourseProgress'

it('permite recuperar un plan desde otro dispositivo y rechaza una revisión antigua', async () => {
  type Row = { user_id: string; revision: number; backup: string }
  let row: Row | null = null
  const client = createClient('https://example.invalid', 'test-public-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (input, init) => {
      const query = new URL(String(input)).searchParams
      const payload = JSON.parse(String(init?.body ?? '{}'))
      const matchesUser = row && query.get('user_id') === 'eq.' + row.user_id
      if (init?.method === 'POST') {
        if (row) return Response.json({ message: 'duplicate' }, { status: 409 })
        row = payload
      } else if (init?.method === 'PATCH') {
        if (!matchesUser || query.get('revision') !== 'eq.' + row?.revision) return Response.json(null)
        row = { ...row, ...payload }
      } else {
        return Response.json(matchesUser ? [row] : [])
      }
      return Response.json({ revision: row!.revision })
    } },
  })
  const first = accountStore('alumno', client)
  const second = accountStore('alumno', client)
  const initial = await first.load()
  expect(initial).toEqual(createEmptyPlan())
  const approved = updateCourseProgress(initial, 'LEN1182', { status: 'approved' })
  await first.save(approved)
  expect(await second.load()).toEqual(approved)
  const next = updateCourseProgress(approved, 'LEN1183', { status: 'in-progress' })
  await second.save(next)
  await expect(first.save(initial)).rejects.toThrow()
  expect(await first.load()).toEqual(next)
})
