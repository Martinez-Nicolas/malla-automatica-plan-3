import { describe, expect, it } from 'vitest'
import { courses } from './courses'

describe('catálogo de la malla', () => {
  it('contiene 60 códigos únicos', () => {
    expect(courses).toHaveLength(60)
    expect(new Set(courses.map((course) => course.id)).size).toBe(60)
  })

  it('mantiene los totales mostrados por semestre', () => {
    const totals = Array.from({ length: 10 }, (_, index) =>
      courses
        .filter((course) => course.semester === index + 1)
        .reduce((sum, course) => sum + course.credits, 0),
    )

    expect(totals).toEqual([30, 30, 32, 28, 29, 31, 29, 43, 42, 30])
  })

  it('solo referencia prerrequisitos existentes', () => {
    const ids = new Set(courses.map((course) => course.id))
    const missingReferences = courses.flatMap((course) =>
      course.prerequisites.filter((id) => !ids.has(id)),
    )

    expect(missingReferences).toEqual([])
  })
})
