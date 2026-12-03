import { useCallback, useEffect, useState } from 'react'
import {
  commitPlan,
  createPlanHistory,
  redoPlan,
  undoPlan,
  type PlanHistory,
} from '../../application/planHistory'
import { updateCourseProgress, type ProgressUpdate } from '../../application/updateCourseProgress'
import { createEmptyPlan, type AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { Mention } from '../../domain/entities/Course'
import { progressRepository } from '../../infrastructure/indexeddb/IndexedDbProgressRepository'

export function useAcademicPlan() {
  const [history, setHistory] = useState<PlanHistory | null>(null)
  const [storageError, setStorageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    progressRepository
      .load()
      .then((stored) => {
        if (active) setHistory(createPlanHistory(stored ?? createEmptyPlan()))
      })
      .catch(() => {
        if (!active) return
        setStorageError('No se pudo leer el progreso guardado. Se inició una sesión temporal.')
        setHistory(createPlanHistory(createEmptyPlan()))
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!history) return
    progressRepository.save(history.present).catch(() => {
      setStorageError('No se pudo guardar el último cambio en este navegador.')
    })
  }, [history])

  const commit = useCallback((transform: (plan: AcademicPlan) => AcademicPlan) => {
    setHistory((current) => {
      if (!current) return current
      return commitPlan(current, transform(current.present))
    })
  }, [])

  const updateProgress = useCallback(
    (courseId: string, update: ProgressUpdate) => {
      commit((plan) => updateCourseProgress(plan, courseId, update))
    },
    [commit],
  )

  const selectMention = useCallback(
    (mention: Mention | null) => {
      commit((plan) => ({ ...plan, selectedMention: mention }))
    },
    [commit],
  )

  const undo = useCallback(() => setHistory((current) => (current ? undoPlan(current) : current)), [])
  const redo = useCallback(() => setHistory((current) => (current ? redoPlan(current) : current)), [])

  return {
    plan: history?.present ?? null,
    loading: history === null,
    canUndo: Boolean(history?.past.length),
    canRedo: Boolean(history?.future.length),
    storageError,
    updateProgress,
    selectMention,
    importPlan: (plan: AcademicPlan) => commit(() => plan),
    undo,
    redo,
  }
}
