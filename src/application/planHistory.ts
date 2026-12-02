import type { AcademicPlan } from '../domain/entities/AcademicPlan'

export interface PlanHistory {
  past: AcademicPlan[]
  present: AcademicPlan
  future: AcademicPlan[]
}

export function createPlanHistory(plan: AcademicPlan): PlanHistory {
  return { past: [], present: plan, future: [] }
}

export function commitPlan(history: PlanHistory, nextPlan: AcademicPlan): PlanHistory {
  return {
    past: [...history.past, history.present],
    present: nextPlan,
    future: [],
  }
}

export function undoPlan(history: PlanHistory): PlanHistory {
  const previous = history.past.at(-1)
  if (!previous) return history

  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  }
}

export function redoPlan(history: PlanHistory): PlanHistory {
  const next = history.future[0]
  if (!next) return history

  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  }
}
