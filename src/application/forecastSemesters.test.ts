import { expect, it } from 'vitest'
import { createEmptyPlan } from '../domain/entities/AcademicPlan'
import { courses } from '../infrastructure/curriculum/courses'
import { forecastSemesters } from './forecastSemesters'
import { updateCourseProgress } from './updateCourseProgress'

it('proyecta Inglés III solo si Inglés II es viable en un semestre anterior', () => {
  let plan = updateCourseProgress(createEmptyPlan(), 'LEN1183', { plannedSemester: 6 })
  plan = updateCourseProgress(plan, 'LEN1184', { plannedSemester: 7 })
  expect(forecastSemesters(courses, plan)[6].entries[0].forecast.eligible).toBe(false)
  plan = updateCourseProgress(plan, 'LEN1182', { status: 'approved' })
  const term = forecastSemesters(courses, plan)[6]
  expect(term.entries[0].current.eligible).toBe(false)
  expect(term.entries[0].forecast.eligible).toBe(true)
  expect(plan.progress.LEN1183.status).toBe('pending')
  const moved = updateCourseProgress(plan, 'LEN1183', { plannedSemester: 7 })
  const together = forecastSemesters(courses, moved)[6]
  expect(together.credits).toBe(6)
  expect(together.entries.find(entry => entry.course.id === 'LEN1184')?.forecast.eligible).toBe(false)
})
