import { useEffect, useMemo, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { cloud } from './infrastructure/cloud/cloudPlan'
import { useAccountPlan } from './presentation/hooks/useAccountPlan'
import { Account } from './presentation/components/Account'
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
  const [user, setUser] = useState<User | null | undefined>(cloud ? undefined : null)
  useEffect(() => {
    const listener = cloud?.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => listener?.data.subscription.unsubscribe()
  }, [])
  if (user === undefined) return <main className="loading-screen">Abriendo sesión…</main>
  return user ? <AccountWorkspace key={user.id} user={user} /> : <LocalWorkspace />
}

function AccountWorkspace({ user }: { user: User }) {
  const state = useAccountPlan(user.id)
  return <Workspace state={state} email={user.email} saving={state.saving} />
}

function LocalWorkspace() {
  const state = useAcademicPlan()
  return <Workspace state={state} />
}

function Workspace({ state, email, saving }: { state: ReturnType<typeof useAcademicPlan>, email?: string, saving?: boolean }) {
  const [selection, setSelection] = useState<string[]>([])
  const [multiple, setMultiple] = useState(false)
  const selectedCourseId = selection.at(-1) ?? null
  function selectCourse(id: string, shift: boolean) {
    setSelection(ids => multiple || shift ? (ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]) : [id])
  }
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
  } = state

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
    return <main className="loading-screen"><div>{storageError ?? 'Preparando tu malla…'} {email && <Account email={email} />}</div></main>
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
            <Account email={email} />
            <button onClick={() => setBackupOpen(true)}>Respaldo</button>
            <button onClick={undo} disabled={!canUndo}>Deshacer</button>
            <button onClick={redo} disabled={!canRedo}>Rehacer</button>
          </div>
        </div>
      </header>

      {storageError && <div className="storage-alert">{storageError}</div>}
      {saving && <div role="status">Guardando en tu cuenta…</div>}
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
        {!planning && <button className="availability-toggle" aria-pressed={multiple}
          title="También puedes usar Shift y clic" onClick={() => { setMultiple(!multiple); if (multiple) setSelection(selectedCourseId ? [selectedCourseId] : []) }}>
          Selección múltiple{selection.length > 1 ? ` (${selection.length})` : ''}
        </button>}
        <button className="availability-toggle" onClick={() => setPlanning(!planning)}>
          {planning ? 'Volver a la malla' : 'Planificar'}
        </button>
        <button className="availability-toggle" onClick={() => setSimulating(true)}>Simular</button>
        {!planning && <button className="availability-toggle" aria-pressed={highlightAvailable}
          onClick={() => setHighlightAvailable(!highlightAvailable)}>
          Disponibles <strong>{available.size}</strong>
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
          selection={selection}
          onSelectCourse={selectCourse}
        />
        {selectedCourse && (
          <CourseDetails
            course={selectedCourse}
            courses={courses}
            plan={plan}
            onClose={() => setSelection([])}
            onUpdate={updateProgress}
          />
        )}
      </section>}
    </main>
  )
}
