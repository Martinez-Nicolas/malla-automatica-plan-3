import { describe, expect, it } from 'vitest'
import { updateCourseProgress } from '../../application/updateCourseProgress'
import { createEmptyPlan } from '../entities/AcademicPlan'
import { courses, coursesById } from '../../infrastructure/curriculum/courses'
import { evaluateEligibility } from './eligibility'

describe('evaluateEligibility', () => {
  it('informa toda la cadena faltante de Inglés III', () => {
    const englishThree = coursesById.get('LEN1184')!
    const result = evaluateEligibility(englishThree, courses, createEmptyPlan())

    expect(result.eligible).toBe(false)
    expect(result.missingCourseIds).toEqual(expect.arrayContaining(['LEN1182', 'LEN1183']))
  })

  it('un ramo cursando todavía no satisface un prerrequisito', () => {
    const englishThree = coursesById.get('LEN1184')!
    let plan = createEmptyPlan()
    plan = updateCourseProgress(plan, 'LEN1182', { status: 'approved' })
    plan = updateCourseProgress(plan, 'LEN1183', { status: 'in-progress' })

    expect(evaluateEligibility(englishThree, courses, plan).eligible).toBe(false)
  })

  it('permite cursar cuando toda la cadena está aprobada', () => {
    const englishThree = coursesById.get('LEN1184')!
    let plan = createEmptyPlan()
    plan = updateCourseProgress(plan, 'LEN1182', { status: 'approved' })
    plan = updateCourseProgress(plan, 'LEN1183', { status: 'approved' })

    expect(evaluateEligibility(englishThree, courses, plan).eligible).toBe(true)
  })

  it('acepta una excepción autorizada y conserva los requisitos faltantes', () => {
    const englishThree = coursesById.get('LEN1184')!
    const plan = updateCourseProgress(createEmptyPlan(), 'LEN1184', {
      exceptionAuthorized: true,
    })
    const result = evaluateEligibility(englishThree, courses, plan)

    expect(result.eligible).toBe(true)
    expect(result.allowedByException).toBe(true)
    expect(result.missingCourseIds).toEqual(expect.arrayContaining(['LEN1182', 'LEN1183']))
  })

  it('aplica la regla global de Práctica Inicial', () => {
    const initialPractice = coursesById.get('INFO1164')!
    const result = evaluateEligibility(initialPractice, courses, createEmptyPlan())

    expect(result.eligible).toBe(false)
    expect(result.missingCourseIds).toHaveLength(29)
  })
})
