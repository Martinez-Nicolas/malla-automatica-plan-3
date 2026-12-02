import type { AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { Course } from '../../domain/entities/Course'
import type { CourseStatus } from '../../domain/entities/CourseProgress'
import { evaluateEligibility, getProgressStatus } from '../../domain/rules/eligibility'
import { getAllDependentIds, getAllPrerequisiteIds } from '../../domain/rules/curriculumGraph'
import type { ProgressUpdate } from '../../application/updateCourseProgress'

interface CourseDetailsProps {
  course: Course
  courses: Course[]
  plan: AcademicPlan
  onClose: () => void
  onUpdate: (courseId: string, update: ProgressUpdate) => void
}

const statusLabel: Record<CourseStatus, string> = {
  pending: 'Pendiente',
  'in-progress': 'Cursando',
  approved: 'Aprobado',
}

export function CourseDetails({ course, courses, plan, onClose, onUpdate }: CourseDetailsProps) {
  const eligibility = evaluateEligibility(course, courses, plan)
  const progress = plan.progress[course.id]
  const status = getProgressStatus(course.id, plan)
  const courseMap = new Map(courses.map((item) => [item.id, item]))
  const allPrerequisites = [...getAllPrerequisiteIds(course.id, courses)]
  const allDependents = [...getAllDependentIds(course.id, courses)]

  const changeStatus = (nextStatus: CourseStatus) => {
    if (nextStatus === 'in-progress' && !eligibility.eligible) return
    onUpdate(course.id, { status: nextStatus })
  }

  const authorizeAndStart = () => {
    onUpdate(course.id, { status: 'in-progress', exceptionAuthorized: true })
  }

  return (
    <aside className="course-details" aria-label={`Detalle de ${course.name}`}>
      <div className="course-details__header">
        <div>
          <span className="eyebrow">{course.code} · Semestre {course.semester}</span>
          <h2>{course.name}</h2>
          <p>{course.credits} créditos</p>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="Cerrar detalle">×</button>
      </div>

      <section>
        <h3>Estado</h3>
        <div className="status-options" role="group" aria-label="Estado del ramo">
          {(['pending', 'in-progress', 'approved'] as CourseStatus[]).map((option) => (
            <button
              key={option}
              className={status === option ? 'active' : ''}
              onClick={() => changeStatus(option)}
              disabled={option === 'in-progress' && !eligibility.eligible}
            >
              {statusLabel[option]}
            </button>
          ))}
        </div>
      </section>

      {!eligibility.eligible && (
        <section className="blocked-panel">
          <strong>No puedes cursar este ramo todavía.</strong>
          <p>Te falta aprobar:</p>
          <ul>
            {eligibility.missingCourseIds.map((id) => (
              <li key={id}>{courseMap.get(id)?.name ?? id}</li>
            ))}
          </ul>
          <button className="warning-button" onClick={authorizeAndStart}>
            Autorizar excepción y cursar
          </button>
        </section>
      )}

      {eligibility.allowedByException && (
        <p className="exception-note">Este ramo está habilitado mediante una excepción autorizada.</p>
      )}

      <section>
        <label className="field-label" htmlFor="planned-semester">Semestre planificado</label>
        <select
          id="planned-semester"
          value={progress?.plannedSemester ?? ''}
          onChange={(event) =>
            onUpdate(course.id, {
              plannedSemester: event.target.value ? Number(event.target.value) : null,
            })
          }
        >
          <option value="">Sin planificar</option>
          {Array.from({ length: 10 }, (_, index) => (
            <option key={index + 1} value={index + 1}>Semestre {index + 1}</option>
          ))}
        </select>
      </section>

      <section className="relation-summary">
        <h3>Cadena académica</h3>
        <p><strong>{allPrerequisites.length}</strong> requisitos anteriores</p>
        <p><strong>{allDependents.length}</strong> ramos posteriores</p>
        {course.globalRequirement && (
          <p className="global-rule">
            {course.globalRequirement.note}
            {!course.globalRequirement.confirmed && ' Requisito pendiente de confirmación.'}
          </p>
        )}
      </section>
    </aside>
  )
}
