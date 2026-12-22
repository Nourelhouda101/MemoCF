// AddSheetModal.jsx — إضافة شيت/جروب خاص. حطيه في src/AddSheetModal.jsx
import { useState } from 'react'
import { ExternalLink, Trash2, X } from 'lucide-react'
import { parseSheetInput, verifySheet } from './api'

export default function AddSheetModal({ settings, onClose, onSave }) {
  const sheets = settings.sheets ?? []
  const hasSavedKey = Boolean(settings.apiKey && settings.apiSecret)
  const [changeKey, setChangeKey] = useState(false)
  const hasKey = hasSavedKey && !changeKey // لو false بنعرض خانات الـ key
  const [input, setInput] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [apiSecret, setApiSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function add(e) {
    e.preventDefault()
    const target = parseSheetInput(input)
    const key = hasKey ? settings.apiKey : apiKey.trim()
    const secret = hasKey ? settings.apiSecret : apiSecret.trim()
    if (!target) return setError('Paste the group link or the group code.')
    if (!key || !secret) return setError('Paste your API key and secret.')
    setBusy(true); setError('')
    try {
      await verifySheet({ handle: settings.handle, apiKey: key, apiSecret: secret }, target) // لو Codeforces رفض هتظهر رسالته هنا
      const exists = sheets.some(s => s.group === target.group && s.contestId === target.contestId)
      onSave({ ...settings, apiKey: key, apiSecret: secret, sheets: exists ? sheets : [...sheets, { ...target, label: input.trim() }] })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="modal-topline"><span className="panel-kicker">PRIVATE SHEETS</span><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div>
        <h2 id="sheet-title">Add a private sheet</h2>
        <p className="onb-sub">Enter the group code once and we’ll load every problem you attempted in that group.</p>

        <form onSubmit={add}>
          <div className="onb-field">
            <label htmlFor="sheet-input">Group code or link</label>
            <input id="sheet-input" value={input} onChange={e => setInput(e.target.value)} placeholder="https://codeforces.com/group/XXXXXXXX/contests" autoComplete="off" autoFocus/>
          </div>

          {!hasKey && (
            <div className="onb-more">
              <p className="onb-why">Private groups need an API key from your Codeforces account (not your password).</p>
              <ol className="onb-steps">
                <li>Open <a href="https://codeforces.com/settings/api" target="_blank" rel="noreferrer">codeforces.com/settings/api <ExternalLink size={11}/></a></li>
                <li>Click <strong>Add API key</strong>, then copy the <strong>Key</strong> and <strong>Secret</strong> here.</li>
              </ol>
              <div className="onb-field"><label htmlFor="sheet-key">API key</label><input id="sheet-key" value={apiKey} onChange={e => setApiKey(e.target.value)} autoComplete="off" spellCheck="false"/></div>
              <div className="onb-field"><label htmlFor="sheet-secret">API secret</label><input id="sheet-secret" type="password" value={apiSecret} onChange={e => setApiSecret(e.target.value)} autoComplete="off" spellCheck="false"/></div>
            </div>
          )}
          {hasKey && (
            <p className="onb-why">
              Using your saved API key (ends with <strong>{settings.apiKey.slice(-4)}</strong>).{' '}
              <button type="button" className="text-button" onClick={() => setChangeKey(true)}>Change key</button>
            </p>
          )}

          {error && <div className="onb-error">Codeforces said: {error}</div>}
          <button className="button button-primary onb-submit" type="submit" disabled={busy}>{busy ? 'Checking…' : 'Add sheet'}</button>
        </form>

        {sheets.length > 0 && (
          <div className="sheet-list">
            <h3>Your sheets</h3>
            {sheets.map((s, i) => (
              <div className="sheet-row" key={i}>
                <span>{s.label || s.group || `Contest ${s.contestId}`}</span>
                <button className="icon-button" aria-label="Remove sheet" onClick={() => onSave({ ...settings, sheets: sheets.filter((_, j) => j !== i) })}><Trash2 size={15}/></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
