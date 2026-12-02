import type { Course } from '../entities/Course'

export function getCourseMap(courses: Course[]): Map<string, Course> {
  return new Map(courses.map((course) => [course.id, course]))
}

export function getDirectDependents(courseId: string, courses: Course[]): Course[] {
  return courses.filter((course) => course.prerequisites.includes(courseId))
}

export function getAllPrerequisiteIds(courseId: string, courses: Course[]): Set<string> {
  const courseMap = getCourseMap(courses)
  const result = new Set<string>()

  function visit(id: string) {
    const course = courseMap.get(id)
    if (!course) return

    for (const prerequisiteId of course.prerequisites) {
      if (result.has(prerequisiteId)) continue
      result.add(prerequisiteId)
      visit(prerequisiteId)
    }
  }

  visit(courseId)
  return result
}

export function getAllDependentIds(courseId: string, courses: Course[]): Set<string> {
  const result = new Set<string>()

  function visit(id: string) {
    for (const dependent of getDirectDependents(id, courses)) {
      if (result.has(dependent.id)) continue
      result.add(dependent.id)
      visit(dependent.id)
    }
  }

  visit(courseId)
  return result
}
