# Arquitectura

La aplicación sigue una arquitectura limpia y pragmática. Las reglas académicas no dependen de React, React Flow, Dexie ni de un servicio remoto.

## Capas

- `domain`: entidades, contratos y reglas puras de prerrequisitos y disponibilidad.
- `application`: casos de uso que modifican el progreso y el historial.
- `infrastructure`: catálogo fijo y adaptadores de persistencia.
- `presentation`: interfaz React y mapa interactivo.

Las dependencias apuntan hacia el dominio. La presentación consume casos de uso y la infraestructura implementa contratos definidos por el dominio.

## Persistencia

`ProgressRepository` es el puerto de almacenamiento. La primera implementación, `IndexedDbProgressRepository`, guarda un usuario local mediante Dexie. Una implementación futura podrá usar Supabase sin cambiar el dominio ni la interfaz.

## Reglas iniciales

- Estados: pendiente, cursando y aprobado.
- Solo un ramo aprobado satisface prerrequisitos.
- La disponibilidad considera toda la cadena anterior.
- Una excepción autorizada permite cursar con requisitos pendientes.
- Las prácticas y el Trabajo de Título pueden usar requisitos globales por semestre.
- La planificación es una propiedad separada del estado del ramo.
- Los cambios de progreso tienen historial de deshacer y rehacer.
