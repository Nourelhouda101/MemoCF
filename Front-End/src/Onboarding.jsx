// Onboarding.jsx — شاشة الدخول: هاندل + API key (اختياري). حطيها في src/Onboarding.jsx
import { useState } from 'react'
import { ArrowUpRight, Code2, ExternalLink } from 'lucide-react'
import { loadSettings } from './api'

export default function Onboarding({ onSubmit, error }) {
  const saved = loadSettings() ?? {}
  const [handle, setHandle] = useState(saved.handle ?? '')
  const [apiKey, setApiKey] = useState('')
  const [apiSecret, setApiSecret] = useState('')
  const [localError, setLocalError] = useState('')

  function submit(e) {
    e.preventDefault()
    const clean = handle.trim().replace(/^@/, '')
    if (!clean) return setLocalError('Enter your Codeforces handle.')
    const same = saved.handle?.toLowerCase() === clean.toLowerCase()
    const key = apiKey.trim() || (same ? saved.apiKey ?? '' : '')
    const secret = apiSecret.trim() || (same ? saved.apiSecret ?? '' : '')
    if (Boolean(key) !== Boolean(secret)) return setLocalError('Enter both the API key and the secret, or leave both empty.')
    setLocalError('')
    // نفس الهاندل: نحتفظ بالشيتات. هاندل جديد: نبدأ من الصفر
    onSubmit({ handle: clean, apiKey: key, apiSecret: secret, sheets: same ? saved.sheets ?? [] : [] })
  }

  const hasSaved = Boolean(saved.apiKey && saved.apiSecret)

  return (
    <div className="onb-wrap">
      <form className="panel onb-card" onSubmit={submit}>
        <div className="brand-mark onb-logo"><Code2 size={22}/></div>
        <h1>Welcome to MemoCF</h1>
        <p className="onb-sub">Enter your Codeforces handle and we’ll collect every problem you’ve attempted.</p>
        <div className="onb-field">
          <label htmlFor="onb-handle">Codeforces handle</label>
          <input id="onb-handle" value={handle} onChange={e => setHandle(e.target.value)} placeholder="your_handle" autoComplete="off" autoFocus/>
        </div>

        <div className="onb-more">
          <p className="onb-why">
            Optional: add an API key to include your private group sheets. Create one at{' '}
            <a href="https://codeforces.com/settings/api" target="_blank" rel="noreferrer">codeforces.com/settings/api <ExternalLink size={11}/></a>
            {' '}(not your password).
          </p>
          <div className="onb-field"><label htmlFor="onb-key">API key</label><input id="onb-key" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder={hasSaved ? `Saved (ends with ${saved.apiKey.slice(-4)})` : ''} autoComplete="off" spellCheck="false"/></div>
          <div className="onb-field"><label htmlFor="onb-secret">API secret</label><input id="onb-secret" type="password" value={apiSecret} onChange={e => setApiSecret(e.target.value)} placeholder={hasSaved ? 'Saved' : ''} autoComplete="new-password" spellCheck="false"/></div>
        </div>

        {(localError || error) && <div className="onb-error">{localError || error}</div>}
        <button className="button button-primary onb-submit" type="submit">Show my problems <ArrowUpRight size={15}/></button>
      </form>
    </div>
  )
}