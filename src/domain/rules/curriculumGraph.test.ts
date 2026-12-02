import { describe, expect, it } from 'vitest'
import { courses } from '../../infrastructure/curriculum/courses'
import { getAllDependentIds, getAllPrerequisiteIds } from './curriculumGraph'

describe('curriculumGraph', () => {
  it('encuentra requisitos transitivos', () => {
    const prerequisites = getAllPrerequisiteIds('LEN1184', courses)
    expect([...prerequisites]).toEqual(expect.arrayContaining(['LEN1182', 'LEN1183']))
  })

  it('encuentra la cadena posterior de Programación I', () => {
    const dependents = getAllDependentIds('INFO1120', courses)
    expect(dependents.has('INFO1123')).toBe(true)
    expect(dependents.has('INFO1126')).toBe(true)
    expect(dependents.has('INFO1191')).toBe(true)
  })
})
