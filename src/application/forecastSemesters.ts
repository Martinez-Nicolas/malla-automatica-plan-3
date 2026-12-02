import type { AcademicPlan } from '../domain/entities/AcademicPlan'
import type { Course } from '../domain/entities/Course'
import { evaluateEligibility } from '../domain/rules/eligibility'

export function forecastSemesters(courses: Course[], plan: AcademicPlan) {
  const projected = { ...plan, progress: { ...plan.progress } }

  return Array.from({ length: 10 }, (_, index) => {
    const semester = index + 1
    const entries = courses.filter(course => plan.progress[course.id]?.plannedSemester === semester)
      .map(course => {
        const current = evaluateEligibility(course, courses, plan)
        const forecast = evaluateEligibility(course, courses, projected)
        return { course, current, forecast }
      })

    // Las aprobaciones proyectadas cuentan a partir del semestre siguiente.
    for (const { course, forecast } of entries) {
      if (forecast.eligible) {
        projected.progress[course.id] = { ...projected.progress[course.id], status: 'approved' }
      }
    }
    return { semester, entries, credits: entries.reduce((sum, { course }) => sum + course.credits, 0) }
  })
}
