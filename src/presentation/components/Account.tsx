import { useEffect, useRef, useState } from 'react'
import { cloud } from '../../infrastructure/cloud/cloudPlan'

export function Account({ email }: { email?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [address, setAddress] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { dialog.current?.close() }, [email])
  if (!cloud) return null
  async function submit() {
    if (!cloud || busy) return
    setBusy(true)
    try {
      const { error } = email ? await cloud.auth.signOut({ scope: 'local' }) :
        await cloud.auth.signInWithOtp({ email: address.trim(), options: { emailRedirectTo: location.origin + location.pathname } })
      if (error) throw error
      setMessage(email ? '' : 'Revisa tu correo y abre el enlace en este dispositivo.')
    } catch {
      setMessage('No se pudo completar la solicitud. Revisa el correo y la conexión antes de reintentar.')
    } finally { setBusy(false) }
  }
  return <>
    <button onClick={() => dialog.current?.showModal()}>{email ? 'Mi cuenta' : 'Iniciar sesión'}</button>
    <dialog className="approval-simulator" ref={dialog} aria-labelledby="account-title">
      <header><h2 id="account-title">Avance sincronizado</h2><button aria-label="Cerrar cuenta" className="icon-button" onClick={() => dialog.current?.close()}>×</button></header>
      <form onSubmit={e => { e.preventDefault(); void submit() }}>
        {email ? <p>Sesión de {email}</p> : <>
          <p>Abre el enlace del correo en cada dispositivo. Para llevar tu avance local a la cuenta, exporta un respaldo antes de iniciar sesión e impórtalo después.</p>
          <label>Correo <input type="email" required autoComplete="email" value={address} onChange={e => setAddress(e.target.value)} /></label>
        </>}
        <button type="submit" className="availability-toggle" disabled={busy}>{email ? 'Cerrar sesión' : 'Enviar enlace de acceso'}</button>
      </form>
      <p role="status">{message}</p>
    </dialog>
  </>
}
