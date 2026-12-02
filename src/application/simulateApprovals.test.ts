import { expect, it } from 'vitest'
import { createEmptyPlan } from '../domain/entities/AcademicPlan'
import { courses } from '../infrastructure/curriculum/courses'
import { simulateApprovals } from './simulateApprovals'
import { updateCourseProgress } from './updateCourseProgress'

it('proyecta solo los ramos nuevos y conserva el avance real', () => {
  const firstPassed = updateCourseProgress(createEmptyPlan(), 'LEN1182', { status: 'approved' })
  const plan = updateCourseProgress(firstPassed, 'LEN1183', { status: 'in-progress' })
  const original = structuredClone(plan)
  const unlocked = simulateApprovals(courses, plan, new Set(['LEN1183']))
  expect(unlocked.map(course => course.id)).toEqual(['LEN1184'])
  expect(plan).toEqual(original)
  expect(simulateApprovals(courses, plan, new Set())).toEqual([])
})
