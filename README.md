# Malla automática · Plan 3

Aplicación web local para explorar la malla de Ingeniería Civil en Informática, registrar el avance académico y planificar futuros semestres.

## Funciones actuales

- Malla interactiva con los 60 ramos registrados.
- Visualización de requisitos anteriores y ramos posteriores.
- Estados pendiente, cursando y aprobado.
- Validación automática de prerrequisitos y requisitos globales.
- Excepciones autorizadas para cursar un ramo bloqueado.
- Planificación por semestre.
- Persistencia local con IndexedDB.
- Historial para deshacer y rehacer cambios.

## Ejecutar localmente

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev
```

La terminal mostrará la dirección local para abrir la aplicación en el navegador.

## Verificaciones

```bash
npm test
npm run typecheck
npm run build
```

La estructura técnica está documentada en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Los antecedentes curriculares originales permanecen en la carpeta [semestres](semestres/).
