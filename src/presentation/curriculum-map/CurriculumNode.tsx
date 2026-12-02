import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import type { Course } from '../../domain/entities/Course'
import type { CourseStatus } from '../../domain/entities/CourseProgress'

export type CourseRelation = 'none' | 'selected' | 'prerequisite' | 'dependent' | 'unrelated'

export type CurriculumNodeData =
  | {
      kind: 'semester'
      semester: number
      credits: number
      courseCount: number
    }
  | {
      kind: 'course'
      course: Course
      status: CourseStatus
      relation: CourseRelation
      eligible: boolean
      plannedSemester: number | null
      exceptionAuthorized: boolean
    }

export type CurriculumFlowNode = Node<CurriculumNodeData, 'curriculum'>

const statusLabel: Record<CourseStatus, string> = {
  pending: 'Pendiente',
  'in-progress': 'Cursando',
  approved: 'Aprobado',
}

export function CurriculumNode({ data }: NodeProps<CurriculumFlowNode>) {
  if (data.kind === 'semester') {
    return (
      <div className="semester-node">
        <strong>Semestre {data.semester}</strong>
        <span>
          {data.credits} cr · {data.courseCount} ramos
        </span>
      </div>
    )
  }

  const { course } = data

  return (
    <article
      className={`course-node status-${data.status} relation-${data.relation}`}
      aria-label={`${course.name}, ${statusLabel[data.status]}`}
    >
      <Handle type="target" position={Position.Left} className="course-handle" />
      <div className="course-node__meta">
        <span>{course.code}</span>
        <span>{course.credits} cr</span>
      </div>
      <h3>{course.name}</h3>
      <div className="course-node__footer">
        <span className="course-status">{statusLabel[data.status]}</span>
        {data.status === 'pending' && data.eligible && <span className="available-badge">Disponible</span>}
        {data.exceptionAuthorized && <span title="Excepción autorizada">Autorizado</span>}
        {data.plannedSemester && <span>Plan S{data.plannedSemester}</span>}
      </div>
      <Handle type="source" position={Position.Right} className="course-handle" />
    </article>
  )
}
