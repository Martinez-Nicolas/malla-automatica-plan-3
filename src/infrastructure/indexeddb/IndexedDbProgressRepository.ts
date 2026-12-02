import type { AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { ProgressRepository } from '../../domain/repositories/ProgressRepository'
import { appDatabase } from './AppDatabase'

export class IndexedDbProgressRepository implements ProgressRepository {
  async load(): Promise<AcademicPlan | null> {
    const stored = await appDatabase.plans.get('local-user')
    return stored?.plan ?? null
  }

  async save(plan: AcademicPlan): Promise<void> {
    await appDatabase.plans.put({ id: 'local-user', plan })
  }

  async clear(): Promise<void> {
    await appDatabase.plans.delete('local-user')
  }
}

export const progressRepository = new IndexedDbProgressRepository()
