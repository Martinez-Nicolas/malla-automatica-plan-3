import { useEffect, useRef, useState } from 'react'
import { parseBackup, serializeBackup } from '../../application/planBackup'
import type { AcademicPlan } from '../../domain/entities/AcademicPlan'

interface Props {
  plan: AcademicPlan
  courses: ReadonlyMap<string, unknown>
  onImport: (plan: AcademicPlan) => void
  onClose: () => void
}

export function BackupDialog({ plan, courses, onImport, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [preview, setPreview] = useState<AcademicPlan | null>(null)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  useEffect(() => { dialog.current?.showModal() }, [])

  function download() {
    const url = URL.createObjectURL(new Blob([serializeBackup(plan)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `malla-plan-3-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function read(file: File) {
    setError('')
    setPreview(null)
    setReading(true)
    try {
      setPreview(parseBackup(await file.text(), courses))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo leer el archivo.')
    } finally {
      setReading(false)
    }
  }

  const entries = Object.values(preview?.progress ?? {})
  return <dialog className="approval-simulator" ref={dialog} onClose={onClose} aria-labelledby="backup-title">
    <header>
      <h2 id="backup-title">Respaldo de mi avance</h2>
      <button className="icon-button" aria-label="Cerrar respaldo" onClick={() => dialog.current?.close()}>×</button>
    </header>
    <p>Guarda tus estados, planificación, excepciones y mención en un archivo que puedes abrir en otro dispositivo.</p>
    <button className="availability-toggle" onClick={download}>Exportar respaldo</button>
    <h3>Importar respaldo</h3>
    <input aria-label="Archivo de respaldo" type="file" accept=".json,application/json" disabled={reading}
      onChange={event => {
        const file = event.currentTarget.files?.[0]
        event.currentTarget.value = ''
        if (file) void read(file)
      }} />
    {reading && <p role="status">Leyendo respaldo…</p>}
    {error && <p role="alert">{error}</p>}
    {preview && <section aria-label="Vista previa del respaldo">
      <p>{entries.filter(item => item.status === 'approved').length} aprobados · {entries.filter(item => item.status === 'in-progress').length} cursando · {entries.filter(item => item.plannedSemester !== null).length} planificados</p>
      <p>Al confirmar se reemplazará tu avance actual. Puedes recuperar el anterior con Deshacer.</p>
      <div className="map-actions">
        <button className="availability-toggle" onClick={() => { onImport(preview); dialog.current?.close() }}>Reemplazar mi avance</button>
        <button className="availability-toggle" onClick={() => setPreview(null)}>Cancelar</button>
      </div>
    </section>}
  </dialog>
}
