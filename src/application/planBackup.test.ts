import { expect, it } from 'vitest'
import { createEmptyPlan } from '../domain/entities/AcademicPlan'
import { coursesById } from '../infrastructure/curriculum/courses'
import { commitPlan, createPlanHistory, undoPlan } from './planHistory'
import { parseBackup, serializeBackup } from './planBackup'
import { updateCourseProgress } from './updateCourseProgress'

const plan = updateCourseProgress({ ...createEmptyPlan(), selectedMention: 'software-development' },
  'LEN1183', { status: 'in-progress', plannedSemester: 7, exceptionAuthorized: true })

it('conserva todos los datos al exportar e importar y permite deshacer el reemplazo', () => {
  const restored = parseBackup(serializeBackup(plan), coursesById)
  expect(restored).toEqual(plan)
  const previous = createEmptyPlan()
  expect(parseBackup(serializeBackup(previous), coursesById)).toEqual(previous)
  expect(undoPlan(commitPlan(createPlanHistory(previous), restored)).present).toEqual(previous)
})

it('rechaza archivos inválidos, versiones incompatibles y ramos ajenos a la malla', () => {
  const text = serializeBackup(plan)
  for (const invalid of ['{', '{}', text.replace('"version": 1', '"version": 2'),
    text.replaceAll('LEN1183', 'FAKE'), text.replace('"plannedSemester": 7', '"plannedSemester": 11'),
    text.replace('in-progress', 'desconocido')]) {
    expect(() => parseBackup(invalid, coursesById)).toThrow()
  }
})
