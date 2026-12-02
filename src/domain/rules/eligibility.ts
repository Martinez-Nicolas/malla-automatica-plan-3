import type { AcademicPlan } from '../entities/AcademicPlan'
import type { Course } from '../entities/Course'
import { getAllPrerequisiteIds } from './curriculumGraph'

export interface EligibilityResult {
  eligible: boolean
  allowedByException: boolean
  missingCourseIds: string[]
  provisionalRequirement: boolean
}

function isCourseInSelectedMention(course: Course, plan: AcademicPlan): boolean {
  if (!course.mention) return true
  if (!plan.selectedMention) return false
  return course.mention === plan.selectedMention
}

export function getProgressStatus(courseId: string, plan: AcademicPlan) {
  return plan.progress[courseId]?.status ?? 'pending'
}

export function evaluateEligibility(
  course: Course,
  courses: Course[],
  plan: AcademicPlan,
): EligibilityResult {
  const missing = new Set<string>()

  for (const prerequisiteId of getAllPrerequisiteIds(course.id, courses)) {
    if (getProgressStatus(prerequisiteId, plan) !== 'approved') {
      missing.add(prerequisiteId)
    }
  }

  if (course.globalRequirement) {
    for (const previousCourse of courses) {
      const isPrevious = previousCourse.semester <= course.globalRequirement.throughSemester
      const isRelevantMention = isCourseInSelectedMention(previousCourse, plan)
      if (
        isPrevious &&
        isRelevantMention &&
        getProgressStatus(previousCourse.id, plan) !== 'approved'
      ) {
        missing.add(previousCourse.id)
      }
    }
  }

  const exceptionAuthorized = plan.progress[course.id]?.exceptionAuthorized ?? false

  return {
    eligible: missing.size === 0 || exceptionAuthorized,
    allowedByException: missing.size > 0 && exceptionAuthorized,
    missingCourseIds: [...missing],
    provisionalRequirement: course.globalRequirement?.confirmed === false,
  }
}
