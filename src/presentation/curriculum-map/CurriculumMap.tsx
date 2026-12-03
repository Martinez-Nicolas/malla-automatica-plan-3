import { useMemo } from 'react'
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type NodeMouseHandler,
  type NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { AcademicPlan } from '../../domain/entities/AcademicPlan'
import type { Course } from '../../domain/entities/Course'
import { getProgressStatus } from '../../domain/rules/eligibility'
import { getAllDependentIds, getAllPrerequisiteIds } from '../../domain/rules/curriculumGraph'
import {
  CurriculumNode,
  type CourseRelation,
  type CurriculumFlowNode,
} from './CurriculumNode'

const nodeTypes: NodeTypes = { curriculum: CurriculumNode }
const columnWidth = 252
const rowHeight = 126
const overview = { padding: 0.08, minZoom: 0.08, maxZoom: 0.72 }

interface CurriculumMapProps {
  available: Set<string>
  highlightAvailable: boolean
  courses: Course[]
  plan: AcademicPlan
  selection: string[]
  onSelectCourse: (courseId: string, shift: boolean) => void
}

export function CurriculumMap({
  available,
  highlightAvailable,
  courses,
  plan,
  selection,
  onSelectCourse,
}: CurriculumMapProps) {
  const prerequisites = useMemo(
    () => new Set(selection.flatMap(id => [...getAllPrerequisiteIds(id, courses)])),
    [courses, selection],
  )
  const dependents = useMemo(
    () => new Set(selection.flatMap(id => [...getAllDependentIds(id, courses)])),
    [courses, selection],
  )
  const related = useMemo(
    () => new Set([...selection, ...prerequisites, ...dependents]),
    [dependents, prerequisites, selection],
  )

  const nodes = useMemo<CurriculumFlowNode[]>(() => {
    const semesterNodes: CurriculumFlowNode[] = Array.from({ length: 10 }, (_, index) => {
      const semester = index + 1
      const semesterCourses = courses.filter((item) => item.semester === semester)
      return {
        id: `semester-${semester}`,
        type: 'curriculum',
        position: { x: index * columnWidth, y: 0 },
        selectable: false,
        draggable: false,
        data: {
          kind: 'semester',
          semester,
          credits: semesterCourses.reduce((sum, item) => sum + item.credits, 0),
          courseCount: semesterCourses.length,
        },
      }
    })

    const courseNodes: CurriculumFlowNode[] = courses.map((course) => {
      const semesterCourses = courses.filter((item) => item.semester === course.semester)
      const row = semesterCourses.findIndex((item) => item.id === course.id)
      let relation: CourseRelation = 'none'
      if (selection.length) {
        if (selection.includes(course.id)) relation = 'selected'
        else if (prerequisites.has(course.id)) relation = 'prerequisite'
        else if (dependents.has(course.id)) relation = 'dependent'
        else relation = 'unrelated'
      }

      const progress = plan.progress[course.id]
      return {
        id: course.id,
        type: 'curriculum',
        position: { x: (course.semester - 1) * columnWidth, y: 72 + row * rowHeight },
        draggable: false,
        data: {
          kind: 'course',
          course,
          status: getProgressStatus(course.id, plan),
          relation,
          eligible: available.has(course.id),
          plannedSemester: progress?.plannedSemester ?? null,
          exceptionAuthorized: progress?.exceptionAuthorized ?? false,
        },
      }
    })

    return [...semesterNodes, ...courseNodes]
  }, [available, courses, dependents, plan, prerequisites, selection])

  const edges = useMemo<Edge[]>(() => {
    if (!selection.length) return []

    return courses.flatMap((course) =>
      course.prerequisites
        .filter((prerequisiteId) => related.has(prerequisiteId) && related.has(course.id))
        .map((prerequisiteId) => ({
          id: `${prerequisiteId}-${course.id}`,
          source: prerequisiteId,
          target: course.id,
          type: 'smoothstep',
          animated: selection.includes(course.id) || selection.includes(prerequisiteId),
          markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--rojizo)' },
          style: { stroke: 'var(--rojizo)', strokeWidth: 2 },
        })),
    )
  }, [courses, related, selection])

  const handleNodeClick: NodeMouseHandler<CurriculumFlowNode> = (event, node) => {
    if (node.data.kind === 'course') onSelectCourse(node.data.course.id, event.shiftKey)
  }

  return (
    <div className={`curriculum-canvas ${highlightAvailable ? 'highlight-available' : ''}`}>
      <ReactFlow<CurriculumFlowNode, Edge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        fitView={!window.matchMedia('(max-width: 600px)').matches}
        defaultViewport={{ x: 16, y: 16, zoom: 0.95 }}
        fitViewOptions={overview}
        zoomOnDoubleClick={false}
        minZoom={overview.minZoom}
        maxZoom={1.35}
        panOnScroll
        selectionOnDrag={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--canvas-dots)" gap={24} size={1} />
        <Controls showInteractive={false} fitViewOptions={overview} />
      </ReactFlow>
    </div>
  )
}
