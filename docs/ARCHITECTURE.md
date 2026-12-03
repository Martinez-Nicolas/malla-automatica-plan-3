# Arquitectura

La aplicación sigue una arquitectura limpia y pragmática. Las reglas académicas no dependen de React, React Flow, Dexie ni de un servicio remoto.

## Capas

- `domain`: entidades, contratos y reglas puras de prerrequisitos y disponibilidad.
- `application`: casos de uso que modifican el progreso y el historial.
- `infrastructure`: catálogo fijo y adaptadores de persistencia.
- `presentation`: interfaz React y mapa interactivo.

Las dependencias apuntan hacia el dominio. La presentación consume casos de uso y la infraestructura implementa contratos definidos por el dominio.

## Persistencia

El modo local usa `IndexedDbProgressRepository` para guardar el avance en IndexedDB mediante Dexie. Al iniciar sesión, la aplicación abre otro espacio de trabajo con el plan de la cuenta. El adaptador `accountStore` valida los datos con el formato versionado del respaldo. Las políticas de PostgreSQL vinculan cada fila al identificador del usuario autenticado.

La cuenta consulta las actualizaciones al abrir la app, al recuperar el foco o la conexión y cada diez segundos. Las ediciones de un dispositivo pasan por una cola. Cada escritura comprueba la revisión leída, y un conflicto recupera el avance remoto y avisa para que el estudiante revise y repita su cambio. Al recibir cambios de otro dispositivo se reinicia el historial local de deshacer.

## Reglas iniciales

- Estados: pendiente, cursando y aprobado.
- Solo un ramo aprobado satisface prerrequisitos.
- La disponibilidad considera toda la cadena anterior.
- Una excepción autorizada permite cursar con requisitos pendientes.
- Las prácticas y el Trabajo de Título pueden usar requisitos globales por semestre.
- La planificación es una propiedad separada del estado del ramo.
- Los cambios de progreso tienen historial de deshacer y rehacer.
