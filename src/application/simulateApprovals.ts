import type { AcademicPlan } from '../domain/entities/AcademicPlan'
import type { Course } from '../domain/entities/Course'
import { evaluateEligibility, getProgressStatus } from '../domain/rules/eligibility'

export function availableCourseIds(courses: Course[], plan: AcademicPlan) {
  return new Set(courses.filter(course =>
    getProgressStatus(course.id, plan) === 'pending' &&
    (!course.mention || !plan.selectedMention || course.mention === plan.selectedMention) &&
    evaluateEligibility(course, courses, plan).eligible
  ).map(course => course.id))
}

export function simulateApprovals(courses: Course[], plan: AcademicPlan, assumed: Set<string>) {
  const progress = { ...plan.progress }
  for (const id of assumed) {
    if (progress[id]?.status === 'in-progress') {
      progress[id] = { ...progress[id], status: 'approved' }
    }
  }
  const current = availableCourseIds(courses, plan)
  const projected = availableCourseIds(courses, { ...plan, progress })
  return courses.filter(course => projected.has(course.id) && !current.has(course.id))
}
