import { useMemo, useState } from 'react'
import type { Mention } from './domain/entities/Course'
import { getProgressStatus } from './domain/rules/eligibility'
import { availableCourseIds } from './application/simulateApprovals'
import { ApprovalSimulator } from './presentation/components/ApprovalSimulator'
import { BackupDialog } from './presentation/components/BackupDialog'
import { SemesterPlanner } from './presentation/components/SemesterPlanner'
import { courses, coursesById } from './infrastructure/curriculum/courses'
import { CourseDetails } from './presentation/components/CourseDetails'
import { CurriculumMap } from './presentation/curriculum-map/CurriculumMap'
import { useAcademicPlan } from './presentation/hooks/useAcademicPlan'

export default function App() {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const [highlightAvailable, setHighlightAvailable] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [planning, setPlanning] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const {
    plan,
    loading,
    canUndo,
    canRedo,
    storageError,
    updateProgress,
    importPlan,
    selectMention,
    undo,
    redo,
  } = useAcademicPlan()

  const available = useMemo(() => plan ? availableCourseIds(courses, plan) : new Set<string>(), [plan])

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
          <h1>Mi malla curricular</h1>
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
            <button onClick={() => setBackupOpen(true)}>Respaldo</button>
            <button onClick={undo} disabled={!canUndo}>Deshacer</button>
            <button onClick={redo} disabled={!canRedo}>Rehacer</button>
          </div>
        </div>
      </header>

      {storageError && <div className="storage-alert">{storageError}</div>}
      {backupOpen && <BackupDialog plan={plan} courses={coursesById} onImport={importPlan} onClose={() => setBackupOpen(false)} />}

      <section className="summary-bar" aria-label="Resumen del avance">
        <div className="status-approved"><strong>{stats.approved}</strong><span>Aprobados</span></div>
        <div className="status-in-progress"><strong>{stats.inProgress}</strong><span>Cursando</span></div>
        <div className="status-pending"><strong>{stats.pending}</strong><span>Pendientes</span></div>
        <div><strong>{stats.credits}</strong><span>Créditos aprobados</span></div>
      </section>

      <div className="map-toolbar">
        <div><h2>{planning ? 'Planificación por semestre' : 'Plan de estudios'}</h2>
          <p>{planning ? 'Organiza tus ramos y revisa qué debes aprobar antes.' : 'Selecciona un ramo para explorar sus requisitos.'}</p>
        </div>
        <div className="map-actions">
        <button className="availability-toggle" onClick={() => setPlanning(!planning)}>
          {planning ? 'Volver a la malla' : 'Planificar por semestre'}
        </button>
        <button className="availability-toggle" onClick={() => setSimulating(true)}>Simular aprobaciones</button>
        {!planning && <button className="availability-toggle" aria-pressed={highlightAvailable}
          onClick={() => setHighlightAvailable(!highlightAvailable)}>
          Ver ramos disponibles <strong>{available.size}</strong>
        </button>}
        </div>
      </div>
      {simulating && <ApprovalSimulator courses={courses} plan={plan}
        initialCourseId={selectedCourseId && plan.progress[selectedCourseId]?.status === 'in-progress' ? selectedCourseId : null}
        onClose={() => setSimulating(false)} />}
      {!planning && highlightAvailable && available.size === 0 && <p className="empty-filter" role="status">No hay ramos pendientes disponibles con tu avance actual.</p>}
      {planning ? <SemesterPlanner courses={courses} plan={plan} onSchedule={(id, plannedSemester) => updateProgress(id, { plannedSemester })} /> :
      <section className={`workspace ${selectedCourse ? 'with-details' : ''}`}>
        <CurriculumMap
          courses={courses}
          plan={plan}
          available={available}
          highlightAvailable={highlightAvailable}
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
      </section>}
    </main>
  )
}
