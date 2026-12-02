export type CourseStatus = 'pending' | 'in-progress' | 'approved'

export interface CourseProgress {
  courseId: string
  status: CourseStatus
  exceptionAuthorized: boolean
  plannedSemester: number | null
  updatedAt: string
}

export type ProgressMap = Record<string, CourseProgress>

export function createPendingProgress(courseId: string): CourseProgress {
  return {
    courseId,
    status: 'pending',
    exceptionAuthorized: false,
    plannedSemester: null,
    updatedAt: new Date(0).toISOString(),
  }
}
