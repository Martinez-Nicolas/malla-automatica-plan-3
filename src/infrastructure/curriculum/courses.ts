import type { Course } from '../../domain/entities/Course'

const course = (
  code: string,
  name: string,
  semester: number,
  credits: number,
  prerequisites: string[] = [],
  extra: Partial<Course> = {},
): Course => ({ id: code, code, name, semester, credits, prerequisites, ...extra })

export const courses: Course[] = [
  // Semestre 1
  course('INFO1120', 'Programación I', 1, 6),
  course('INFO1139', 'Programación de Robot', 1, 6),
  course('INFO1122', 'Introducción a los Sistemas de Base de Datos', 1, 6),
  course('MAT1184', 'Tópicos de Matemáticas para la Programación', 1, 6),
  course('FIS1102', 'Física', 1, 6),

  // Semestre 2
  course('INFO1116', 'Mantención y Administración de Sistemas', 2, 6, ['INFO1122']),
  course('INFO1123', 'Programación II', 2, 6, ['INFO1120']),
  course('INFO1118', 'Desarrollo Web', 2, 6, ['INFO1122']),
  course('MAT1185', 'Álgebra para la Computación', 2, 6, ['MAT1184']),
  course('INFO1170', 'Taller de Integración I', 2, 3, ['INFO1139', 'INFO1122']),
  course('ELAC', 'Electivo Antropológico', 2, 3),

  // Semestre 3
  course('INFO1126', 'Programación III', 3, 6, ['INFO1123']),
  course('INFO1156', 'Diseño de Software', 3, 6, ['INFO1123']),
  course('INFO1154', 'Interconexión de Redes', 3, 5, ['INFO1116']),
  course('INFO1155', 'Arquitectura de Hardware', 3, 5, ['INFO1123']),
  course('MAT1186', 'Introducción al Cálculo', 3, 5, ['MAT1185']),
  course('MAT1187', 'Álgebra Lineal para la Computación', 3, 5, ['MAT1185']),

  // Semestre 4
  course('INFO1157', 'Sistemas Inteligentes', 4, 6, ['INFO1155']),
  course('INFO1128', 'Interfaces de Gráfica de Usuario', 4, 6, ['INFO1126']),
  course('INFO1158', 'Teoría de Grafos', 4, 5, ['MAT1187']),
  course('MAT1188', 'Cálculo Intermedio', 4, 5, ['MAT1186', 'MAT1187']),
  course('INFO1171', 'Taller de Integración II', 4, 3, ['INFO1170']),
  course('ELTE', 'Electivo Teológico', 4, 3),

  // Semestre 5
  course('INFO1163', 'Desarrollo de Aplicaciones Empresariales', 5, 6, ['INFO1128']),
  course('MAT1189', 'Cálculo Avanzado', 5, 6, ['MAT1188']),
  course('INFO1108', 'Sistemas de Computación y Plataforma Tecnológica', 5, 5, ['INFO1157']),
  course('INFO1159', 'Algoritmos de Optimización', 5, 5, ['MAT1188']),
  course('LEN1182', 'Inglés I', 5, 4),
  course('EI1', 'Electivo para la Diversidad', 5, 3),

  // Semestre 6
  course('MAT1190', 'Ecuaciones Diferenciales', 6, 6, ['MAT1189', 'INFO1108']),
  course('FIS1115', 'Física Eléctrica', 6, 6, ['MAT1189']),
  course('INFO1164', 'Práctica Inicial', 6, 6, [], {
    globalRequirement: {
      throughSemester: 5,
      confirmed: true,
      note: 'Requiere todos los ramos de los semestres 1 al 5 aprobados.',
    },
  }),
  course('INFO1165', 'Estadística Computacional', 6, 4, ['MAT1189']),
  course('LEN1183', 'Inglés II', 6, 3, ['LEN1182']),
  course('INFO1166', 'Taller de Integración III', 6, 3, ['INFO1171']),
  course('EI2', 'Electivo para la Diversidad', 6, 3),

  // Semestre 7
  course('INFO1167', 'Robótica', 7, 6, ['MAT1190', 'FIS1115']),
  course('INFO1168', 'Aseguramiento de la Información y Seguridad', 7, 6, ['INFO1108']),
  course('INFO1169', 'Teoría de Sistemas', 7, 6, ['MAT1190', 'INFO1165']),
  course('INFO1184', 'Inteligencia de Negocios', 7, 5, ['INFO1165']),
  course('LEN1184', 'Inglés III', 7, 3, ['LEN1183']),
  course('EI3', 'Electivo para la Diversidad', 7, 3),

  // Semestre 8
  course('INFO1185', 'Inteligencia Artificial', 8, 6, ['INFO1168']),
  course('INFO1186', 'Mención 1: Tópico Avanzado de Tecnologías de Información I', 8, 6, [], {
    mention: 'information-technologies',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1187', 'Mención 1: Tópicos Avanzados de Tecnologías de Información II', 8, 6, [], {
    mention: 'information-technologies',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1188', 'Mención 2: Tópicos Avanzados de Desarrollo de Software I', 8, 6, [], {
    mention: 'software-development',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1189', 'Mención 2: Tópicos Avanzados de Desarrollo de Software II', 8, 6, [], {
    mention: 'software-development',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1148', 'Teoría de la Computación', 8, 5, ['INFO1167']),
  course('INFO1162', 'Planificación Estratégica', 8, 5, ['INFO1184']),
  course('INFO1173', 'Taller de Integración IV', 8, 3, ['INFO1166']),

  // Semestre 9
  course('INFO1191', 'Simulación', 9, 6, ['INFO1185']),
  course('INFO1192', 'Mención 1: Tópico Avanzado de Tecnologías de Información III', 9, 6, ['INFO1186'], {
    mention: 'information-technologies',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1193', 'Mención 1: Tópico Avanzado de Tecnologías de Información IV', 9, 6, ['INFO1187'], {
    mention: 'information-technologies',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1194', 'Mención 2: Tópicos Avanzados de Desarrollo de Software III', 9, 6, ['INFO1188'], {
    mention: 'software-development',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1195', 'Mención 2: Tópicos Avanzados de Desarrollo de Software IV', 9, 6, ['INFO1189'], {
    mention: 'software-development',
    globalRequirement: {
      throughSemester: 7,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 7.',
    },
  }),
  course('INFO1196', 'Evaluación de Proyectos y Plan de Negocios', 9, 5, ['INFO1162']),
  course('INFO1190', 'Taller de Preparación para Vida Laboral', 9, 4),
  course('IETI433', 'Ética Profesional', 9, 3),

  // Semestre 10
  course('INFO1198', 'Práctica Profesional', 10, 17, [], {
    globalRequirement: {
      throughSemester: 9,
      confirmed: true,
      note: 'Requiere todas las actividades curriculares hasta el semestre 9.',
    },
  }),
  course('INFO1197', 'Trabajo de Título', 10, 13, [], {
    globalRequirement: {
      throughSemester: 9,
      confirmed: false,
      note: 'La nota (3) indica este requisito, pero queda pendiente de confirmación.',
    },
  }),
]

export const coursesById = new Map(courses.map((item) => [item.id, item]))
