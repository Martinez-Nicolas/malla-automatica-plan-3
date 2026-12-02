import type { AcademicPlan } from '../entities/AcademicPlan'

export interface ProgressRepository {
  load(): Promise<AcademicPlan | null>
  save(plan: AcademicPlan): Promise<void>
  clear(): Promise<void>
}
