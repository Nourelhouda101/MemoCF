// api.js — كل كلام الفرونت مع الباك + التخزين المحلي. حطيه في src/api.js

const API = import.meta.env.VITE_API_URL ?? '' // '' = نفس الدومين (الـ proxy بتاع Vite)
const SETTINGS_KEY = 'memocf-settings'
const LOCAL_PREFIX = 'memocf-local-'

// ---------- الإعدادات (handle + key + لينكات الشيتات) في متصفح اليوزر ----------
export function loadSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) } catch { return null }
}
export function saveSettings(s) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)) }
export function clearSettings() { localStorage.removeItem(SETTINGS_KEY) }

// ---------- revisedAt و notes: بتتحفظ في المتصفح لكل handle ----------
function readLocal(handle) {
  try { return JSON.parse(localStorage.getItem(LOCAL_PREFIX + handle.toLowerCase())) ?? {} } catch { return {} }
}
export function saveLocal(handle, problemId, patch) {
  const all = readLocal(handle)
  all[problemId] = { ...all[problemId], ...patch }
  localStorage.setItem(LOCAL_PREFIX + handle.toLowerCase(), JSON.stringify(all))
}
function applyLocal(handle, problems) {
  const mine = readLocal(handle)
  return problems.map(p => ({ ...p, revisedAt: mine[p.id]?.revisedAt ?? null, notes: mine[p.id]?.notes ?? '' }))
}

// ---------- طلبات الباك ----------
async function request(path, body) {
  const res = await fetch(API + path, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

// ---------- تحويل اللينكات اللي اليوزر لزقها لـ targets ----------
// codeforces.com/group/CODE/contest/ID → { group, contestId }
// codeforces.com/group/CODE            → { group }  (كل contests الجروب)
// codeforces.com/gym/ID أو /contest/ID  → { contestId }
export function parseSheetLinks(text) {
  const targets = new Map()
  const add = (key, t) => { if (!targets.has(key)) targets.set(key, t) } // أول واحد (اللي فيه الجروب) هو اللي يفضل
  for (const raw of (text || '').split(/\s+/).filter(Boolean)) {
    let m
    if ((m = raw.match(/group\/([A-Za-z0-9]+)\/contest\/(\d+)/))) {
      add(`c${m[2]}`, { group: m[1], contestId: Number(m[2]) })
    } else if ((m = raw.match(/group\/([A-Za-z0-9]+)/))) {
      add(`g${m[1]}`, { group: m[1] })
    } else if ((m = raw.match(/(?:gym|contest)\/(\d+)/)) || (m = raw.match(/^(\d{5,})$/))) {
      add(`c${m[1]}`, { contestId: Number(m[1]) })
    }
  }
  return [...targets.values()]
}

// ---------- دمج مسائل جت من أكتر من مصدر ----------
function mergeInto(map, list) {
  for (const p of list) {
    const cur = map.get(p.id)
    if (!cur) { map.set(p.id, p); continue }
    const seen = new Set(cur.submissions.map(s => s.id))
    const subs = [...cur.submissions, ...p.submissions.filter(s => !seen.has(s.id))]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
    map.set(p.id, { ...cur, submissions: subs, attempts: subs.length, lastAttempt: subs[0].date })
  }
}

// اليوزر ممكن يلزق لينك جروب/gym أو كود الجروب لوحده
export function parseSheetInput(text) {
  const t = (text || '').trim()
  const fromLinks = parseSheetLinks(t)
  if (fromLinks.length) return fromLinks[0]
  if (/^[A-Za-z0-9]{3,24}$/.test(t) && !/^\d+$/.test(t)) return { group: t }
  return null
}

// بيتأكد إن Codeforces بيسمح بالوصول للجروب/الـ contest ده قبل ما نحفظه
export async function verifySheet({ handle, apiKey, apiSecret }, target) {
  const problems = await request('/api/group-problems', { apiKey, apiSecret, handle, sheets: [target] })
  return { problems: problems.length }
}

/**
 * بيحمّل المسائل: البيانات العامة الأول (من غير key)، وبعدين الشيتات اللي اليوزر ضافها (settings.sheets).
 * onUpdate(problems) بيتنادي بعد كل خطوة، onProgress({done,total}) للعداد.
 * بيرجّع { skipped } = عدد الجروبات/الـ contests اللي فشلت.
 */
/**
 * بيحمّل المسائل: البيانات العامة الأول (من غير key)، وبعدين الشيتات اللي اليوزر ضافها (settings.sheets).
 * onUpdate(problems) بيتنادي بعد كل خطوة، onProgress({done,total}) للعداد.
 * بيرجّع { skipped } = عدد المرات اللي تحميل الشيتات فشل فيها.
 */
export async function loadAll(settings, { onUpdate, onProgress }) {
  const { handle, apiKey, apiSecret, sheets = [] } = settings
  const map = new Map()
  const push = () => onUpdate(applyLocal(handle, [...map.values()]))

  mergeInto(map, await request(`/api/problems/${encodeURIComponent(handle)}`))
  push()

  if (!apiKey || !apiSecret || sheets.length === 0) return { skipped: 0 }

  let skipped = 0
  onProgress?.({ done: 0, total: 1 })
  try {
    const list = await request('/api/group-problems', { apiKey, apiSecret, handle, sheets })
    console.info(`[memocf] sheets: ${list.length} problems`)
    mergeInto(map, list)
    push()
  } catch (err) {
    if (err.status === 401) throw err
    console.warn(`[memocf] sheets failed: ${err.message}`)
    skipped++
  }
  onProgress?.({ done: 1, total: 1 })
  return { skipped }
}
