import type { AcademicPlan } from '../domain/entities/AcademicPlan'
import type { CourseProgress, CourseStatus } from '../domain/entities/CourseProgress'

export interface ProgressUpdate {
  status?: CourseStatus
  exceptionAuthorized?: boolean
  plannedSemester?: number | null
}

export function updateCourseProgress(
  plan: AcademicPlan,
  courseId: string,
  update: ProgressUpdate,
): AcademicPlan {
  const current: CourseProgress = plan.progress[courseId] ?? {
    courseId,
    status: 'pending',
    exceptionAuthorized: false,
    plannedSemester: null,
    updatedAt: new Date(0).toISOString(),
  }

  return {
    ...plan,
    progress: {
      ...plan.progress,
      [courseId]: {
        ...current,
        ...update,
        updatedAt: new Date().toISOString(),
      },
    },
  }
}
