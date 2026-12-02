import { expect, it } from 'vitest'
import { createEmptyPlan } from '../domain/entities/AcademicPlan'
import { courses } from '../infrastructure/curriculum/courses'
import { simulateApprovals } from './simulateApprovals'
import { updateCourseProgress } from './updateCourseProgress'

it('proyecta solo los ramos nuevos y conserva el avance real', () => {
  const firstPassed = updateCourseProgress(createEmptyPlan(), 'LEN1182', { status: 'approved' })
  const plan = updateCourseProgress(firstPassed, 'LEN1183', { status: 'in-progress' })
  const original = structuredClone(plan)
  const { unlocked, closer } = simulateApprovals(courses, plan, new Set(['LEN1183']))
  expect(unlocked.map(course => course.id)).toEqual(['LEN1184'])
  expect(closer.some(entry => entry.course.id === 'LEN1184')).toBe(false)
  expect(plan).toEqual(original)
  expect(simulateApprovals(courses, plan, new Set())).toEqual({ unlocked: [], closer: [] })
})

it('separa los requisitos cubiertos, directos, anteriores y globales', () => {
  const plan = updateCourseProgress(createEmptyPlan(), 'MAT1186', { status: 'in-progress' })
  const { closer, unlocked } = simulateApprovals(courses, plan, new Set(['MAT1186']))
  expect(unlocked).toEqual([])
  const calculus = closer.find(entry => entry.course.id === 'MAT1188')
  expect(calculus?.covered.direct).toEqual(['MAT1186'])
  expect(calculus?.remaining.direct).toEqual(['MAT1187'])
  expect(calculus?.remaining.earlier).toEqual(expect.arrayContaining(['MAT1184', 'MAT1185']))
  expect(closer.find(entry => entry.course.id === 'INFO1164')?.covered.global).toContain('MAT1186')
})
