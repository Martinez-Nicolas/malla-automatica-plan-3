import { useEffect, useRef, useState } from 'react'
import { simulateApprovals } from '../../application/simulateApprovals'
import type { AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { Course } from '../../domain/entities/Course'

interface Props {
  courses: Course[]
  plan: AcademicPlan
  initialCourseId: string | null
  onClose: () => void
}

export function ApprovalSimulator({ courses, plan, initialCourseId, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [assumed, setAssumed] = useState(() => new Set(initialCourseId ? [initialCourseId] : []))
  const studying = courses.filter(course => plan.progress[course.id]?.status === 'in-progress')
  const unlocked = simulateApprovals(courses, plan, assumed)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  function toggle(id: string) {
    setAssumed(previous => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <dialog ref={dialog} className="approval-simulator" aria-labelledby="simulator-title" onClose={onClose}>
      <header>
        <h2 id="simulator-title">Simular aprobaciones</h2>
        <button className="icon-button" aria-label="Cerrar simulador" onClick={() => dialog.current?.close()}>×</button>
      </header>
      {studying.length === 0 ? <p>Marca un ramo como «Cursando» en la malla para probar qué abriría al aprobarlo.</p> : <>
        <p>Elige los ramos que supones aprobados. Tu avance guardado se conserva al salir.</p>
        <fieldset>
          <legend>Ramos que estás cursando</legend>
          {studying.map(course => <label key={course.id}>
            <input type="checkbox" checked={assumed.has(course.id)} onChange={() => toggle(course.id)} />
            {course.name}
          </label>)}
        </fieldset>
        <h3>Ramos que se habilitarían</h3>
        <p role="status">{!assumed.size ? 'Selecciona al menos un ramo.' : unlocked.length
          ? `Nuevos ramos disponibles: ${unlocked.length}.`
          : 'Con esta selección aún no se habilitan ramos nuevos.'}</p>
        {unlocked.length > 0 && <ul>{unlocked.map(course =>
          <li key={course.id}>{course.name} · Semestre {course.semester}</li>
        )}</ul>}
      </>}
    </dialog>
  )
}
