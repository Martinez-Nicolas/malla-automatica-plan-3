# Semestre 2

**Carga académica total:** 30 créditos  
**Cantidad total de ramos:** 6  
**Estado de la documentación:** completo (6 de 6 ramos revisados)

## Ramos

| Código | Ramo | Créditos | Prerrequisitos | Habilita directamente |
|---|---|---:|---|---|
| INFO1116 | Mantención y Administración de Sistemas | 6 | INFO1122 — Introducción a los Sistemas de Base de Datos | INFO1154 — Interconexión de Redes |
| INFO1123 | Programación II | 6 | INFO1120 — Programación I | INFO1126 — Programación III; INFO1156 — Diseño de Software; INFO1155 — Arquitectura de Hardware |
| INFO1118 | Desarrollo Web | 6 | INFO1122 — Introducción a los Sistemas de Base de Datos | Ningún ramo |
| MAT1185 | Álgebra para la Computación | 6 | MAT1184 — Tópicos de Matemáticas para la Programación | MAT1186 — Introducción al Cálculo; MAT1187 — Álgebra Lineal para la Computación |
| INFO1170 | Taller de Integración I | 3 | INFO1139 — Programación de Robot; INFO1122 — Introducción a los Sistemas de Base de Datos | INFO1171 — Taller de Integración II |
| ELAC | Electivo Antropológico | 3 | Ninguno | Ningún ramo |

## Relaciones directas

```text
INFO1122 Introducción a los Sistemas de Base de Datos
└── INFO1116 Mantención y Administración de Sistemas
    └── INFO1154 Interconexión de Redes

INFO1120 Programación I
└── INFO1123 Programación II
    ├── INFO1126 Programación III
    ├── INFO1156 Diseño de Software
    └── INFO1155 Arquitectura de Hardware

INFO1122 Introducción a los Sistemas de Base de Datos
└── INFO1118 Desarrollo Web
    └── Sin dependencias posteriores

MAT1184 Tópicos de Matemáticas para la Programación
└── MAT1185 Álgebra para la Computación
    ├── MAT1186 Introducción al Cálculo
    └── MAT1187 Álgebra Lineal para la Computación

INFO1139 Programación de Robot ──────────────────────┐
                                                    ├── INFO1170 Taller de Integración I
INFO1122 Introducción a los Sistemas de Base de Datos ┘   └── INFO1171 Taller de Integración II

ELAC Electivo Antropológico
└── Sin prerrequisitos ni dependencias posteriores
```

## Observaciones

- Las relaciones registradas son directas; las cadenas posteriores se documentarán en los semestres correspondientes.
- Desarrollo Web no muestra dependencias posteriores en la visualización revisada.
- Taller de Integración I exige Programación de Robot e Introducción a los Sistemas de Base de Datos.
- El Electivo Antropológico no es prerrequisito ni depende de otro ramo.
