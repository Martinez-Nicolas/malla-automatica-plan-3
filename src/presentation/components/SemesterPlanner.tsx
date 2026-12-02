import { useState } from 'react'
import { forecastSemesters } from '../../application/forecastSemesters'
import type { AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { Course } from '../../domain/entities/Course'

interface Props {
  courses: Course[]
  plan: AcademicPlan
  onSchedule: (id: string, semester: number | null) => void
}

export function SemesterPlanner({ courses, plan, onSchedule }: Props) {
  const [chosen, setChosen] = useState('')
  const [target, setTarget] = useState(1)
  const groups = forecastSemesters(courses, plan)
  const byId = new Map(courses.map(course => [course.id, course]))
  const options = groups.map(({ semester }) => <option key={semester} value={semester}>Semestre {semester}</option>)
  const candidates = courses.filter(course => !plan.progress[course.id]?.plannedSemester &&
    plan.progress[course.id]?.status !== 'approved' &&
    (!course.mention || !plan.selectedMention || course.mention === plan.selectedMention))

  return <section className="semester-planner" aria-label="Planificación por semestre">
    <form onSubmit={event => {
      event.preventDefault()
      if (candidates.some(course => course.id === chosen)) onSchedule(chosen, target)
      setChosen('')
    }}>
      <label>Ramo<select value={chosen} onChange={event => setChosen(event.target.value)}>
        <option value="">Selecciona un ramo</option>
        {candidates.map(course => <option key={course.id} value={course.id}>{course.name}</option>)}
      </select></label>
      <label>Planificar para<select value={target} onChange={event => setTarget(Number(event.target.value))}>{options}</select></label>
      <button className="availability-toggle" disabled={!candidates.some(course => course.id === chosen)}>Agregar ramo</button>
    </form>
    <div className="semester-groups">
      {groups.map(({ semester, entries, credits }) => <section key={semester} className="semester-group">
        <header><h3>Semestre {semester}</h3><strong>{credits} créditos</strong></header>
        {entries.length === 0 && <p>Sin ramos planificados.</p>}
        {entries.map(({ course, current, forecast }) => {
          const prerequisiteNames = (ids: string[]) => ids.map(id => {
            const term = plan.progress[id]?.plannedSemester
            return (byId.get(id)?.name ?? id) + (term ? ` (semestre ${term})` : '')
          }).join(', ')
          let message = 'Cumples los requisitos.'
          if (plan.progress[course.id].status === 'approved') message = 'Ya aprobado.'
          else if (plan.progress[course.id].exceptionAuthorized) message = 'Excepción autorizada.'
          else if (!forecast.eligible) message = 'Debes aprobar antes: ' + prerequisiteNames(forecast.missingCourseIds)
          else if (!current.eligible) message = 'Podrías cursarlo si apruebas: ' + prerequisiteNames(current.missingCourseIds)
          return <article key={course.id}>
            <h4>{course.name} <small>· {course.credits} cr</small></h4>
            <p>{message}</p>
            {forecast.provisionalRequirement && <p>Requisito global pendiente de confirmación.</p>}
            <select aria-label={`Mover ${course.name}`} value={semester}
              onChange={event => onSchedule(course.id, Number(event.target.value) || null)}>
              <option value="">Quitar del plan</option>{options}
            </select>
          </article>
        })}
      </section>)}
    </div>
  </section>
}
