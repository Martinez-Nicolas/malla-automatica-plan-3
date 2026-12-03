import type { AcademicPlan } from '../domain/entities/AcademicPlan'

const format = 'malla-automatica-plan-3'

export function serializeBackup(plan: AcademicPlan): string {
  return JSON.stringify({ format, version: 1, plan }, null, 2)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseBackup(text: string, knownCourses: ReadonlyMap<string, unknown>): AcademicPlan {
  let backup: unknown
  try {
    backup = JSON.parse(text)
  } catch {
    throw new Error('El archivo no contiene JSON válido.')
  }
  if (!isRecord(backup) || backup.format !== format || backup.version !== 1) {
    throw new Error('El formato o la versión del respaldo no es compatible con esta malla.')
  }
  const plan = backup.plan
  if (!isRecord(plan) || !isRecord(plan.progress)) throw new Error('Faltan los datos de avance.')
  const { selectedMention } = plan
  if (selectedMention !== null && selectedMention !== 'information-technologies' && selectedMention !== 'software-development') {
    throw new Error('La mención del respaldo no es válida.')
  }
  const progress: AcademicPlan['progress'] = {}
  for (const [id, entry] of Object.entries(plan.progress)) {
    if (!knownCourses.has(id) || !isRecord(entry) || entry.courseId !== id) {
      throw new Error('El respaldo contiene un ramo desconocido o mal identificado.')
    }
    const { status, plannedSemester, exceptionAuthorized, updatedAt } = entry
    if ((status !== 'pending' && status !== 'approved' && status !== 'in-progress') ||
      (plannedSemester !== null && (typeof plannedSemester !== 'number' || !Number.isInteger(plannedSemester) || plannedSemester < 1 || plannedSemester > 10)) ||
      typeof exceptionAuthorized !== 'boolean' || typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) {
      throw new Error(`Revisa los datos de avance del ramo ${id}.`)
    }
    progress[id] = { courseId: id, status, plannedSemester, exceptionAuthorized, updatedAt }
  }
  return { selectedMention, progress }
}
