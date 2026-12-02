import { useMemo, useState } from 'react'
import type { Mention } from './domain/entities/Course'
import { getProgressStatus } from './domain/rules/eligibility'
import { courses, coursesById } from './infrastructure/curriculum/courses'
import { CourseDetails } from './presentation/components/CourseDetails'
import { CurriculumMap } from './presentation/curriculum-map/CurriculumMap'
import { useAcademicPlan } from './presentation/hooks/useAcademicPlan'

export default function App() {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const {
    plan,
    loading,
    canUndo,
    canRedo,
    storageError,
    updateProgress,
    selectMention,
    undo,
    redo,
  } = useAcademicPlan()

  const stats = useMemo(() => {
    if (!plan) return { approved: 0, inProgress: 0, pending: courses.length, credits: 0 }
    return courses.reduce(
      (result, course) => {
        const status = getProgressStatus(course.id, plan)
        if (status === 'approved') {
          result.approved += 1
          result.credits += course.credits
        } else if (status === 'in-progress') {
          result.inProgress += 1
        } else {
          result.pending += 1
        }
        return result
      },
      { approved: 0, inProgress: 0, pending: 0, credits: 0 },
    )
  }, [plan])

  if (loading || !plan) {
    return <main className="loading-screen">Preparando tu malla…</main>
  }

  const selectedCourse = selectedCourseId ? coursesById.get(selectedCourseId) : undefined

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <span className="eyebrow">Ingeniería Civil en Informática · Plan 3</span>
          <h1>Mi malla</h1>
          <p>Explora requisitos, registra tu avance y planifica los próximos semestres.</p>
        </div>
        <div className="header-actions">
          <label>
            Mención
            <select
              value={plan.selectedMention ?? ''}
              onChange={(event) => selectMention((event.target.value || null) as Mention | null)}
            >
              <option value="">Sin seleccionar</option>
              <option value="information-technologies">Tecnologías de la Información</option>
              <option value="software-development">Desarrollo de Software</option>
            </select>
          </label>
          <div className="history-actions">
            <button onClick={undo} disabled={!canUndo}>Deshacer</button>
            <button onClick={redo} disabled={!canRedo}>Rehacer</button>
          </div>
        </div>
      </header>

      {storageError && <div className="storage-alert">{storageError}</div>}

      <section className="summary-bar" aria-label="Resumen del avance">
        <div><strong>{stats.approved}</strong><span>Aprobados</span></div>
        <div><strong>{stats.inProgress}</strong><span>Cursando</span></div>
        <div><strong>{stats.pending}</strong><span>Pendientes</span></div>
        <div><strong>{stats.credits}</strong><span>Créditos aprobados</span></div>
        <p>Toca un ramo para ver su cadena completa. Arrastra para recorrer la malla.</p>
      </section>

      <section className={`workspace ${selectedCourse ? 'with-details' : ''}`}>
        <CurriculumMap
          courses={courses}
          plan={plan}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
        />
        {selectedCourse && (
          <CourseDetails
            course={selectedCourse}
            courses={courses}
            plan={plan}
            onClose={() => setSelectedCourseId(null)}
            onUpdate={updateProgress}
          />
        )}
      </section>
    </main>
  )
}
