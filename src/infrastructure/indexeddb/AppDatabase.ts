import Dexie, { type EntityTable } from 'dexie'
import type { AcademicPlan } from '../../domain/entities/AcademicPlan'

export interface StoredPlan {
  id: 'local-user'
  plan: AcademicPlan
}

export class AppDatabase extends Dexie {
  plans!: EntityTable<StoredPlan, 'id'>

  constructor() {
    super('malla-automatica-plan-3')
    this.version(1).stores({
      plans: 'id',
    })
  }
}

export const appDatabase = new AppDatabase()
