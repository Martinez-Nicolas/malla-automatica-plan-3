import type { AcademicPlan } from '../domain/entities/AcademicPlan'
import type { Course } from '../domain/entities/Course'
import { evaluateEligibility, getProgressStatus } from '../domain/rules/eligibility'
import { getAllPrerequisiteIds } from '../domain/rules/curriculumGraph'

function pendingCourses(courses: Course[], plan: AcademicPlan) {
  return courses.filter(course =>
    getProgressStatus(course.id, plan) === 'pending' &&
    (!course.mention || !plan.selectedMention || course.mention === plan.selectedMention))
}

export function availableCourseIds(courses: Course[], plan: AcademicPlan) {
  return new Set(pendingCourses(courses, plan).filter(course =>
    evaluateEligibility(course, courses, plan).eligible).map(course => course.id))
}

type RequirementGroups = { direct: string[], earlier: string[], global: string[] }
interface PartialResult {
  course: Course
  covered: RequirementGroups
  remaining: RequirementGroups
}

export function simulateApprovals(courses: Course[], plan: AcademicPlan, assumed: Set<string>) {
  const progress = { ...plan.progress }
  for (const id of assumed) {
    if (progress[id]?.status === 'in-progress') {
      progress[id] = { ...progress[id], status: 'approved' }
    }
  }
  const projected = { ...plan, progress }
  const unlocked: Course[] = []
  const closer: PartialResult[] = []
  for (const course of pendingCourses(courses, plan)) {
    const before = evaluateEligibility(course, courses, plan)
    if (before.eligible) continue
    const after = evaluateEligibility(course, courses, projected)
    if (after.eligible) {
      unlocked.push(course)
      continue
    }
    if (after.missingCourseIds.length === before.missingCourseIds.length) continue
    const chain = getAllPrerequisiteIds(course.id, courses)
    const group = (ids: string[]): RequirementGroups => ({
      direct: ids.filter(id => course.prerequisites.includes(id)),
      earlier: ids.filter(id => chain.has(id) && !course.prerequisites.includes(id)),
      global: ids.filter(id => !chain.has(id)),
    })
    const covered = before.missingCourseIds.filter(id => !after.missingCourseIds.includes(id))
    closer.push({ course, covered: group(covered), remaining: group(after.missingCourseIds) })
  }
  return { unlocked, closer }
}
