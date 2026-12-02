import type { Mention } from './Course'
import type { ProgressMap } from './CourseProgress'

export interface AcademicPlan {
  progress: ProgressMap
  selectedMention: Mention | null
}

export function createEmptyPlan(): AcademicPlan {
  return {
    progress: {},
    selectedMention: null,
  }
}
