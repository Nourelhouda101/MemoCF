import { readFile } from 'node:fs/promises'
import express from 'express'
import cors from 'cors'

import {
  fetchSubmissions, fetchSignedUserStatus, fetchContestSubmissions, listGroupContests, fetchGroupSubmissions, groupByProblem,
} from './cf.js'

const app = express()
// في الإنتاج حطي FRONTEND_ORIGIN=https://your-site.vercel.app
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true }))
app.use(express.json({ limit: '10kb' }))
// مهم: مفيش logging للـ body، عشان الـ key والـ secret ما يتسجلوش في أي مكان

const HANDLE_RE = /^[\w.-]{1,32}$/
const GROUP_RE = /^[A-Za-z0-9]{3,24}$/
const KEY_RE = /^[\w-]{8,128}$/

const bad = (res, msg) => res.status(400).json({ error: msg })
const fail = (res, err) => {
  console.warn('[cf error]', err.status || 500, err.message) // رسالة Codeforces بس، من غير key ولا secret
  res.status(err.status || 500).json({ error: err.message })
}

function readCreds(body) {
  const apiKey = String(body.apiKey ?? '').trim()
  const apiSecret = String(body.apiSecret ?? '').trim()
  console.log('[creds]', apiKey.slice(-4), apiSecret.length, apiSecret.slice(-2))
  return KEY_RE.test(apiKey) && KEY_RE.test(apiSecret) ? { apiKey, apiSecret } : null
}

// ---- كاش للبيانات العامة (60 ثانية لكل handle) ----
const CACHE_TTL_MS = 60_000
const cache = new Map()

// GET /api/problems/:handle → problemset + contests العادية (من غير key)
app.get('/api/problems/:handle', async (req, res) => {
  const { handle } = req.params
  if (!HANDLE_RE.test(handle)) return bad(res, 'Invalid handle')
  try {
    const key = handle.toLowerCase()
    const hit = cache.get(key)
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return res.json(hit.problems)

    const problems = groupByProblem(await fetchSubmissions(handle))
    cache.set(key, { at: Date.now(), problems })
    res.json(problems)
  } catch (err) { fail(res, err) }
})

// GET /api/sheets → الشيتات والجيمات المظبوطة في sheets.json (اليوزر مش بيدخلها)
app.get('/api/sheets', async (_req, res) => {
  try {
    const cfg = JSON.parse(await readFile(new URL('./sheets.json', import.meta.url), 'utf8'))
    res.json({ groups: cfg.groups ?? [], contestIds: cfg.contestIds ?? [] })
  } catch {
    res.json({ groups: [], contestIds: [] })
  }
})

// POST /api/my-status  body: { handle, apiKey, apiSecret } → user.status موقّع
app.post('/api/my-status', async (req, res) => {
  const creds = readCreds(req.body)
  const { handle } = req.body
  if (!creds) return bad(res, 'Missing or invalid API key/secret')
  if (!HANDLE_RE.test(String(handle))) return bad(res, 'Invalid handle')
  try {
    res.json(groupByProblem(await fetchSignedUserStatus(creds, handle)))
  } catch (err) { fail(res, err) }
})

// POST /api/group-contests  body: { apiKey, apiSecret, group } → { contestIds }
app.post('/api/group-contests', async (req, res) => {
  const creds = readCreds(req.body)
  const { group } = req.body
  if (!creds) return bad(res, 'Missing or invalid API key/secret')
  if (!GROUP_RE.test(String(group))) return bad(res, 'Invalid group code')
  try {
    res.json({ contestIds: await listGroupContests(creds, group) })
  } catch (err) { fail(res, err) }
})

// POST /api/contest-problems  body: { handle, apiKey, apiSecret, contestId, group? } → problems
app.post('/api/contest-problems', async (req, res) => {
  const creds = readCreds(req.body)
  const { handle, contestId, group } = req.body
  if (!creds) return bad(res, 'Missing or invalid API key/secret')
  if (!HANDLE_RE.test(String(handle))) return bad(res, 'Invalid handle')
  if (!Number.isInteger(contestId) || contestId <= 0) return bad(res, 'Invalid contestId')
  if (group != null && !GROUP_RE.test(String(group))) return bad(res, 'Invalid group code')
  try {
    const subs = await fetchContestSubmissions(creds, handle, contestId, group ?? null)
    res.json(groupByProblem(subs))
  } catch (err) { fail(res, err) }
})

// POST /api/group-problems  body: { handle, apiKey, apiSecret, sheets: [{group?, contestId?}] } → problems
app.post('/api/group-problems', async (req, res) => {
  const creds = readCreds(req.body)
  const { handle, sheets } = req.body
  if (!creds) return bad(res, 'Missing or invalid API key/secret')
  if (!HANDLE_RE.test(String(handle))) return bad(res, 'Invalid handle')
  if (!Array.isArray(sheets) || sheets.length === 0 || sheets.length > 50) return bad(res, 'Invalid sheets')
  for (const s of sheets) {
    if (s.group != null && !GROUP_RE.test(String(s.group))) return bad(res, 'Invalid group code')
    if (s.contestId != null && !(Number.isInteger(s.contestId) && s.contestId > 0)) return bad(res, 'Invalid contestId')
  }
  try {
    res.json(groupByProblem(await fetchGroupSubmissions(creds, handle, sheets)))
  } catch (err) { fail(res, err) }
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`MemoCF backend on http://localhost:${PORT}`))
