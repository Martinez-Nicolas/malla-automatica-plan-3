import { useEffect, useMemo, useRef, useState } from 'react'
import { accountStore, cloud } from '../../infrastructure/cloud/cloudPlan'
import { commitPlan, createPlanHistory, redoPlan, undoPlan, type PlanHistory } from '../../application/planHistory'
import { updateCourseProgress, type ProgressUpdate } from '../../application/updateCourseProgress'
import type { AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { Mention } from '../../domain/entities/Course'

export function useAccountPlan(userId: string) {
  const store = useMemo(() => accountStore(userId, cloud!), [userId])
  const [history, setHistory] = useState<PlanHistory | null>(null)
  const latest = useRef<PlanHistory | null>(null)
  const queue = useRef(Promise.resolve())
  const active = useRef(false)
  const [storageError, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(0)

  function publish(value: PlanHistory) {
    latest.current = value
    if (active.current) setHistory(value)
  }

  useEffect(() => {
    active.current = true
    let scheduled = false
    const refresh = () => {
      if (scheduled) return
      scheduled = true
      queue.current = queue.current.then(async () => {
        if (!active.current) return
        const plan = await store.load()
        if (JSON.stringify(plan) !== JSON.stringify(latest.current?.present)) publish(createPlanHistory(plan))
        if (active.current) setError(previous => previous?.startsWith('No se pudo leer') ? null : previous)
      }).catch(() => {
        if (active.current) setError('No se pudo leer la cuenta. Se volverá a intentar al recuperar la conexión.')
      }).finally(() => { scheduled = false })
    }
    refresh()
    const timer = window.setInterval(refresh, 10000)
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    return () => {
      active.current = false
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [store])

  function change(transform: (current: PlanHistory) => PlanHistory) {
    setPending(n => n + 1)
    queue.current = queue.current.then(async () => {
      if (!active.current || !latest.current) return
      const next = transform(latest.current)
      if (next === latest.current) return
      try {
        await store.save(next.present)
        publish(next)
        if (active.current) setError(null)
      } catch {
        if (active.current) setError('Cambio sin guardar. Revisa tu conexión y el avance de la cuenta antes de repetirlo.')
        const restored = await store.load()
        publish(createPlanHistory(restored))
      }
    }).catch(() => {
      if (active.current) setError('No se pudo verificar el último cambio. Reconecta y revisa el avance guardado.')
    }).finally(() => { if (active.current) setPending(n => n - 1) })
  }

  return {
    plan: history?.present ?? null, loading: !history, storageError, saving: pending > 0,
    canUndo: Boolean(history?.past.length), canRedo: Boolean(history?.future.length),
    updateProgress: (id: string, patch: ProgressUpdate) =>
      change(h => commitPlan(h, updateCourseProgress(h.present, id, patch))),
    importPlan: (plan: AcademicPlan) => change(h => commitPlan(h, plan)),
    selectMention: (selectedMention: Mention | null) => change(h => commitPlan(h, { ...h.present, selectedMention })),
    undo: () => change(undoPlan), redo: () => change(redoPlan),
  }
}
