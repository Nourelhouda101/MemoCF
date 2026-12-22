import AddSheetModal from './AddSheetModal'
import Onboarding from './Onboarding'
import { loadSettings, saveSettings, clearSettings, saveLocal, loadAll } from './api'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, ArrowDownUp, ArrowLeft, ArrowUpRight, BookOpen, Check,
  CheckCircle2, ChevronDown, CircleHelp, Code2, Command, ExternalLink,
  Filter, Flame, Github, LayoutDashboard, ListChecks, LogOut, Menu,
  Moon, MoreHorizontal, Search, Settings2, ShieldCheck, Sparkles,
  Sun, Target, TrendingUp, UserRound, X, Zap
} from 'lucide-react'

const THEME_KEY = 'memocf-theme'


function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function relativeDate(value) {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86400000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days} days ago`
  if (days < 365) return `${Math.floor(days / 30)} months ago`
  return `${Math.floor(days / 365)} years ago`
}

function Verdict({ value }) {
  const good = value === 'OK'
  return <span className={`verdict ${good ? 'verdict-ok' : 'verdict-fail'}`}><span className="verdict-dot"/>{good ? 'Accepted' : value.replaceAll('_', ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase())}</span>
}

function App() {
  const [addOpen, setAddOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [problems, setProblems] = useState([])
  const [sync, setSync] = useState(null)
  const [authError, setAuthError] = useState('')
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark')
  const [activeTab, setActiveTab] = useState('attempted')
  const [period, setPeriod] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('attempts')
  const [selected, setSelected] = useState(null)
  const [page, setPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [toast, setToast] = useState('')

  const handle = settings?.handle ?? ''
  const connected = Boolean(settings)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!settings) return
    let cancelled = false
    setProblems([]); setAuthError('')
    loadAll(settings, {
      onUpdate: list => !cancelled && setProblems(list),
      onProgress: p => !cancelled && setSync(p),
    })
      .then(({ skipped }) => { if (!cancelled && skipped) setToast(`${skipped} contests couldn't be loaded`) })
      .catch(err => {
        if (cancelled) return
        clearSettings(); setSettings(null); setAuthError(err.message)
      })
      .finally(() => !cancelled && setSync(null))
    return () => { cancelled = true }
  }, [settings])

  const revisedCount = problems.filter(p => p.revisedAt).length
  const attemptedCount = problems.length
  const totalAttempts = problems.reduce((sum, p) => sum + p.attempts, 0)
  const acceptedCount = problems.filter(p => p.submissions.some(s => s.verdict === 'OK')).length
  const revisionRate = attemptedCount ? Math.round(revisedCount / attemptedCount * 100) : 0

  const visibleProblems = useMemo(() => {
    const cutoff = period === '7d' ? 7 : period === '30d' ? 30 : period === '1y' ? 365 : Infinity
    const filtered = problems.filter(p => {
      // Search is global: when a query exists, include matches from both tabs.
      const matchesTab = query
        ? true
        : (activeTab === 'revised' ? Boolean(p.revisedAt) : !p.revisedAt)
      const matchesQuery = !query || [
        p.name, p.id, String(p.rating), ...p.tags
      ].join(' ').toLowerCase().includes(query.toLowerCase())
      const age = (Date.now() - new Date(p.lastAttempt).getTime()) / 86400000
      return matchesTab && matchesQuery && age <= cutoff
    })
    return filtered.sort((a, b) => {
      if (activeTab === 'revised') return new Date(b.revisedAt) - new Date(a.revisedAt)
      if (sort === 'rating') return (b.rating || 0) - (a.rating || 0)
      if (sort === 'recent') return new Date(b.lastAttempt) - new Date(a.lastAttempt)
      return b.attempts - a.attempts
    })
  }, [problems, activeTab, period, query, sort])

  const topTopics = useMemo(() => {
    const counts = {}
    problems.forEach(p => p.tags.forEach(tag => {
      counts[tag] = (counts[tag] || 0) + p.attempts
    }))
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3)
  }, [problems])

  function toggleRevision(id) {
    const revisedAt = problems.find(p => p.id === id)?.revisedAt ? null : new Date().toISOString()
    saveLocal(handle, id, { revisedAt })
    setProblems(prev => prev.map(p => p.id === id ? { ...p, revisedAt } : p))
    setToast('Revision status updated')
  }

  function saveNote(id, notes) {
    saveLocal(handle, id, { notes })
    setProblems(prev => prev.map(p => p.id === id ? { ...p, notes } : p))
  }

  const selectedProblem = problems.find(p => p.id === selected)

  if (!settings) return <Onboarding error={authError} onSubmit={s => { saveSettings(s); setSettings(s) }} />

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''} ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Code2 size={21}/></div>
          <span>memo<span className="brand-accent">cf</span><sup>•</sup></span>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => { setPage('dashboard'); setSidebarOpen(false) }}><LayoutDashboard size={18}/>Dashboard</button>
          <button className={`nav-item ${page === 'profile' ? 'active' : ''}`} onClick={() => { setPage('profile'); setSidebarOpen(false) }}><Activity size={18}/>Your profile</button>
        </nav>

        <div className="workspace-label nav-label-gap">PREFERENCES</div>
        <nav className="side-nav">
          <button className={`nav-item ${page === 'account' ? 'active' : ''}`} onClick={() => { setPage('account'); setSidebarOpen(false) }}><UserRound size={18}/>Connect account</button>
          <button className="nav-item" onClick={() => setToast('Settings will be available in a later version')}><Settings2 size={18}/>Settings</button>
        </nav>

        <div className="sidebar-spacer"/>
        <div className="sidebar-tip">
          <div className="tip-icon"><Sparkles size={16}/></div>
          <strong>Small steps, big progress.</strong>
          <p>Keep revisiting problems. That's how patterns become intuition.</p>
        </div>
        <button className="account-chip" onClick={() => setPage('account')}>
          <div className="avatar">{(handle || 'N').slice(0, 1).toUpperCase()}</div>
          <div className="account-meta"><strong>{handle || 'Connect account'}</strong><span>{connected ? 'Codeforces account' : 'Not connected'}</span></div>
          <MoreHorizontal size={18} className="muted-icon"/>
        </button>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"/>}

      <main className={`main-area ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button desktop-sidebar-toggle"
              onClick={() => setSidebarCollapsed(prev => !prev)}
              aria-label={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
              title={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
            ><Menu size={20}/></button>
            <button className="icon-button menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{page === 'dashboard' ? 'Dashboard' : page === 'profile' ? 'Your profile' : 'Connect account'}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="top-search">
              <Search size={16}/>
              <input value={query} onChange={e => { setQuery(e.target.value); setPage('dashboard') }} placeholder="Search problems..." aria-label="Search problems"/>
              <kbd>/</kbd>
              {query && <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search"><X size={13}/></button>}
            </div>
            <button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
            <button className="top-avatar" onClick={() => setPage('profile')} title="Your profile">{(handle || 'N').slice(0, 1).toUpperCase()}</button>
          </div>
        </header>

        <div className="page-content">
          {page === 'dashboard' && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow"><span className="eyebrow-dot"/> YOUR PRACTICE, IN ONE PLACE</div>
                  <h1>Problem workspace<span className="heading-period">.</span></h1>
                  <p className="page-subtitle">A little review today makes tomorrow's contest easier.</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="button button-secondary" onClick={() => setAddOpen(true)}><ListChecks size={16}/>Add private sheet</button>
                  <button className="button button-secondary connect-shortcut" onClick={() => setPage('account')}><ShieldCheck size={16}/>{connected ? 'Account connected' : 'Connect Codeforces'}</button>
                </div>
              </div>

              <section className="stats-grid">
                <StatCard icon={<BookOpen size={18}/>} label="Unique problems" value={attemptedCount} foot="Across all submissions" tone="blue"/>
                <StatCard icon={<Zap size={18}/>} label="Total attempts" value={totalAttempts} foot="Accepted and rejected" tone="purple"/>
                <StatCard icon={<CheckCircle2 size={18}/>} label="Revised problems" value={revisedCount} foot={`${revisionRate}% of your list`} tone="green"/>
                <StatCard icon={<Target size={18}/>} label="Solved problems" value={acceptedCount} foot="At least one accepted submission" tone="cyan"/>
              </section>

              <section className="panel problems-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Your problems</h2>
                    <p>Track every attempt and make revision a habit.</p>
                  </div>
                  <div className="total-pill"><span className="status-pulse"/>{visibleProblems.length} problems</div>
                  {sync && <div className="total-pill">Syncing sheets {sync.done}/{sync.total}…</div>}
                </div>

                <div className="tabs-toolbar">
                  <div className="tabs" role="tablist">
                    <button className={`tab ${activeTab === 'attempted' ? 'selected' : ''}`} onClick={() => setActiveTab('attempted')}><Activity size={15}/>Attempted <span>{problems.filter(p => !p.revisedAt).length}</span></button>
                    <button className={`tab ${activeTab === 'revised' ? 'selected' : ''}`} onClick={() => setActiveTab('revised')}><ListChecks size={15}/>Revised <span>{revisedCount}</span></button>
                  </div>
                  <div className="filter-row">
                    <FilterSelect
                      icon={<Filter size={16}/>}
                      label="Filter by last attempted"
                      value={period}
                      onChange={setPeriod}
                      options={[
                        { value: 'all', label: 'All time' },
                        { value: '7d', label: 'Last 7 days' },
                        { value: '30d', label: 'Last month' },
                        { value: '1y', label: 'Last year' },
                      ]}
                    />
                    {activeTab === 'attempted' && (
                      <FilterSelect
                        className="sort-control"
                        icon={<ArrowDownUp size={16}/>}
                        label="Sort problems"
                        value={sort}
                        onChange={setSort}
                        options={[
                          { value: 'attempts', label: 'Most attempted' },
                          { value: 'recent', label: 'Most recent' },
                          { value: 'rating', label: 'Highest rating' },
                        ]}
                      />
                    )}
                  </div>
                </div>

                <div className="table-wrap">
                  <table className="problem-table">
                    <thead><tr><th className="problem-col">PROBLEM</th><th>RATING</th><th>TOPICS</th><th>ATTEMPTS</th><th>LAST ATTEMPT</th><th className="revise-col">{query ? 'STATUS' : (activeTab === 'revised' ? 'REVISED' : 'REVISE')}</th><th/></tr></thead>
                    <tbody>
                      {visibleProblems.map(problem => (
                        <tr key={problem.id}>
                          <td>
                            <div className="problem-name-cell">
                              <div className="problem-symbol">{problem.index}</div>
                              <div className="problem-title-wrap"><button className="problem-title" onClick={() => setSelected(problem.id)}>{problem.name.trim()}</button><span className="problem-id">{problem.contestId}{problem.index}</span></div>
                            </div>
                          </td>
                          <td><Rating rating={problem.rating}/></td>
                          <td className="topics-wrapper">
                            {problem.tags.slice(0, 2).map((tag, index) => (
                              <span
                                className={`topic-chip topic-color-${index % 6}`}
                                key={tag}
                              >
                                {tag}
                              </span>
                            ))}
                          </td>
                    <td><span className="attempt-count">{problem.attempts}</span></td>
                          <td><span className="date-main">{relativeDate(problem.lastAttempt)}</span><span className="date-sub">{formatDate(problem.lastAttempt)}</span></td>
                          <td>{query ? <button className={`revision-check ${problem.revisedAt ? 'checked' : ''}`} onClick={() => toggleRevision(problem.id)} aria-label={problem.revisedAt ? 'Mark as not revised' : 'Mark as revised'} title={problem.revisedAt ? 'Revised' : 'Not revised'}>{problem.revisedAt && <Check size={13}/>}</button> : <button className={`revision-check ${problem.revisedAt ? 'checked' : ''}`} onClick={() => toggleRevision(problem.id)} aria-label={problem.revisedAt ? 'Mark as not revised' : 'Mark as revised'}>{problem.revisedAt && <Check size={13}/>}</button>}</td>
                          <td><button className="row-more" onClick={() => setSelected(problem.id)} aria-label={`Show details for ${problem.name}`}><ArrowUpRight size={17}/></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {visibleProblems.length === 0 && <div className="empty-state"><div className="empty-icon"><Search size={22}/></div><strong>No problems found</strong><p>Try changing your search or time filter.</p><button className="button button-secondary" onClick={() => { setQuery(''); setPeriod('all') }}>Clear filters</button></div>}
                </div>
                <div className="table-footer"><span>Showing <strong>{visibleProblems.length}</strong> of <strong>{problems.filter(p => activeTab === 'revised' ? p.revisedAt : !p.revisedAt).length}</strong> problems</span><span className="footer-note"><CircleHelp size={14}/> Demo data · API integration comes next</span></div>
              </section>

              <div className="bottom-grid">
                <section className="panel insight-panel">
                  <div className="small-panel-heading"><div><span className="panel-kicker">YOUR FOCUS</span><h3>Top topics</h3></div><span className="mini-icon purple"><Flame size={17}/></span></div>
                  <div className="topic-bars">
                    {topTopics.map(([tag, count], i) => <div className="topic-bar-row" key={tag}><div className="topic-bar-label"><span>{tag}</span><strong>{count} attempts</strong></div><div className="bar-track"><div className={`bar-fill bar-${i}`} style={{ width: `${Math.max(10, count / (topTopics[0]?.[1] || 1) * 100)}%` }}/></div></div>)}
                  </div>
                </section>
                <section className="panel insight-panel progress-panel">
                  <div className="small-panel-heading"><div><span className="panel-kicker">REVISION PROGRESS</span><h3>Keep the momentum</h3></div><span className="mini-icon green"><TrendingUp size={17}/></span></div>
                  <div className="progress-content"><div className="progress-ring" style={{'--progress': `${revisionRate * 3.6}deg`}}><div><strong>{revisionRate}%</strong><span>REVISED</span></div></div><div className="progress-copy"><strong>{revisedCount} of {attemptedCount} problems</strong><p>Every problem you revisit strengthens your recall. Keep going!</p><button className="text-button" onClick={() => setActiveTab('revised')}>View revised problems <ArrowUpRight size={14}/></button></div></div>
                </section>
              </div>
            </>
          )}

          {page === 'profile' && <ProfilePage handle={handle} problems={problems} totalAttempts={totalAttempts} revisedCount={revisedCount} topTopics={topTopics}/>}
          {page === 'account' && <AccountPage handle={handle} onChange={() => setSettings(null)}/>}
        </div>
        <footer className="app-footer"><span>MemoCF <span className="footer-dot">·</span> Built for thoughtful practice</span><span>Frontend preview <span className="footer-dot">·</span> v0.1.0</span></footer>
      </main>

      {selectedProblem && <ProblemModal problem={selectedProblem} onClose={() => setSelected(null)} onToggle={() => toggleRevision(selectedProblem.id)} onSave={notes => saveNote(selectedProblem.id, notes)}/>}
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
      {addOpen && <AddSheetModal settings={settings} onClose={() => setAddOpen(false)} onSave={s => { saveSettings(s); setSettings(s); setAddOpen(false) }}/>}
    </div>
  )
}

function FilterSelect({ icon, label, value, options, onChange, className = '' }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const current = options.find(o => o.value === value) || options[0]

  useEffect(() => {
    if (!open) return
    const onPointerDown = e => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector('.filter-trigger')?.focus()
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function moveFocus(e, direction) {
    e.preventDefault()
    const items = [...rootRef.current.querySelectorAll('.filter-option')]
    if (!items.length) return
    const index = items.indexOf(document.activeElement)
    const next = index === -1
      ? (direction > 0 ? 0 : items.length - 1)
      : (index + direction + items.length) % items.length
    items[next].focus()
  }

  function onKeyDown(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    if (!open) { e.preventDefault(); setOpen(true); return }
    moveFocus(e, e.key === 'ArrowDown' ? 1 : -1)
  }

  return (
    <div ref={rootRef} className={`filter-control ${open ? 'open' : ''} ${className}`} onKeyDown={onKeyDown}>
      <button
        type="button"
        className="filter-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(prev => !prev)}
      >
        {icon}
        <span className="filter-value">{current.label}</span>
        <ChevronDown size={15} className="filter-chevron"/>
      </button>
      {open && (
        <div className="filter-menu" role="listbox" aria-label={label}>
          {options.map(option => (
            <button
              type="button"
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className={`filter-option ${option.value === value ? 'selected' : ''}`}
              onClick={() => { onChange(option.value); setOpen(false) }}
            >
              {option.label}
              {option.value === value && <Check size={14}/>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value, foot, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value.toLocaleString()}</div><div className="stat-foot">{foot}</div></div>
}

function Rating({ rating }) {
  let cls = 'rating-low'
  if (rating >= 1600) cls = 'rating-high'
  else if (rating >= 1200) cls = 'rating-mid'
  return <span className={`rating ${cls}`}>{rating || '—'}</span>
}

function ProfilePage({ handle, problems, totalAttempts, revisedCount, topTopics }) {
  const solved = problems.filter(p => p.submissions.some(s => s.verdict === 'OK')).length
  const rejected = problems.reduce((sum, p) => sum + p.submissions.filter(s => s.verdict !== 'OK').length, 0)
  return <div className="subpage">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR PROGRESS</div><h1>Your profile<span className="heading-period">.</span></h1><p className="page-subtitle">A snapshot of your problem-solving journey.</p></div></div>
    <section className="profile-hero panel"><div className="profile-avatar">{(handle || 'N').slice(0,1).toUpperCase()}</div><div className="profile-identity"><span className="connected-label"><span className="status-pulse"/> CONNECTED ACCOUNT</span><h2>{handle}</h2><p>Codeforces handle · Demo profile</p></div><div className="profile-badge"><ShieldCheck size={16}/> Practice in progress</div></section>
    <div className="stats-grid profile-stats"><StatCard icon={<BookOpen size={18}/>} label="Unique problems" value={problems.length} foot="Problems attempted" tone="blue"/><StatCard icon={<Zap size={18}/>} label="Total attempts" value={totalAttempts} foot="All verdicts included" tone="purple"/><StatCard icon={<CheckCircle2 size={18}/>} label="Revised" value={revisedCount} foot="Marked for review" tone="green"/><StatCard icon={<Target size={18}/>} label="Solved" value={solved} foot={`${rejected} rejected submissions`} tone="cyan"/></div>
    <section className="panel profile-topics"><div className="panel-heading"><div><h2>Most practiced topics</h2><p>Ranked by number of attempts across your problems.</p></div></div>{topTopics.map(([tag, count], i) => <div className="profile-topic-row" key={tag}><span className="topic-rank">0{i+1}</span><div className="profile-topic-name"><strong>{tag}</strong><span>{count} attempts</span></div><div className="topic-progress"><div style={{width:`${count / (topTopics[0]?.[1] || 1) * 100}%`}}/></div><span className="topic-revised-count">{problems.filter(p => p.revisedAt && p.tags.includes(tag)).length} revised</span></div>)}</section>
  </div>
}

function AccountPage({ handle, onChange }) {
  return <div className="subpage account-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR ACCOUNT</div><h1>Connect Codeforces<span className="heading-period">.</span></h1><p className="page-subtitle">Change your handle or add sheets and gyms.</p></div></div>
    <section className="panel" style={{ padding: 28 }}>
      <p>Connected as <strong>{handle}</strong>.</p>
      <button className="button button-primary" onClick={onChange}>Change handle / sheets <ArrowUpRight size={15}/></button>
    </section>
  </div>
}

function ProblemModal({ problem, onClose, onToggle, onSave }) {
  const [notes, setNotes] = useState(problem.notes || '')
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    setNotes(problem.notes || '')
    setSaved(false)
  }, [problem.id])
  const url = problem.url ?? `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="modal-topline"><span className="panel-kicker">PROBLEM DETAILS</span><button className="icon-button" onClick={onClose} aria-label="Close details"><X size={19}/></button></div>
      <div className="detail-title-row"><div><div className="detail-id">CF {problem.contestId}{problem.index}</div><h2 id="detail-title">{problem.name.trim()}</h2></div><Rating rating={problem.rating}/></div>
<div className="detail-tags">
        {problem.tags.map((tag, index) => (
          <span className={`topic-chip topic-color-${index % 6}`} key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <div className="detail-actions"><a className="button button-primary" href={url} target="_blank" rel="noreferrer">Go to problem <ExternalLink size={15}/></a><button className={`button ${problem.revisedAt ? 'button-success' : 'button-secondary'}`} onClick={onToggle}>{problem.revisedAt ? <CheckCircle2 size={15}/> : <ListChecks size={15}/>} {problem.revisedAt ? 'Marked as revised' : 'Mark as revised'}</button></div>
      <div className="detail-section"><div className="section-title"><h3>Submission history</h3><span>{problem.submissions.length} attempts</span></div><div className="submission-list">{[...problem.submissions].sort((a,b) => new Date(b.date)-new Date(a.date)).map(sub => <div className="submission-row" key={sub.id}><div className="submission-icon">{sub.verdict === 'OK' ? <CheckCircle2 size={16}/> : <X size={16}/>}</div><div className="submission-info"><strong>Submission #{sub.id}</strong><span>{sub.language}</span></div><div className="submission-result"><Verdict value={sub.verdict}/><span>{formatDate(sub.date)}</span></div></div>)}</div></div>
      <div className="detail-section notes-section"><div className="section-title"><h3>Your notes</h3><span>Saved in this browser</span></div><textarea value={notes} onChange={e => { setNotes(e.target.value); setSaved(false) }} placeholder="Write down the key idea, the mistake you made, or what you want to remember next time..."/><div className="notes-footer"><span>Personal reminders for your next revision.</span><button className={`button button-small ${saved ? 'button-saved' : 'button-primary'}`} onClick={() => { onSave(notes); setSaved(true) }}>{saved ? <CheckCircle2 size={15}/> : <Check size={14}/>} {saved ? 'Saved!' : 'Save notes'}</button></div></div>
    </section>
  </div>
}

export default App
