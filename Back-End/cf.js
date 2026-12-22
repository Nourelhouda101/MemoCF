// cf.js — بيكلم Codeforces API ويحوّل الـ submissions لنفس شكل الـ problems اللي الفرونت متوقعه
// مفيش حاجة بتتخزن هنا: الـ key والـ secret بيتستخدموا للطلب الواحد وبعدين بيتنسوا.

import { createHash, randomBytes } from 'node:crypto'

const CF_BASE = 'https://codeforces.com/api'
const GYM_MIN_ID = 100000 // أي contestId >= 100000 ده gym/mashup/group

// ---------- طابور مشترك: Codeforces بيسمح بـ request كل ~2 ثانية للسيرفر كله ----------
const sleep = ms => new Promise(r => setTimeout(r, ms))
let queue = Promise.resolve()
function throttled(fn) {
  const run = queue.then(fn)
  queue = run.then(() => sleep(2100), () => sleep(2100))
  return run
}

function cfError(comment, httpStatus) {
  const err = new Error(comment || `Codeforces responded with ${httpStatus}`)
  if (/not found/i.test(comment)) err.status = 404
  else if (/apiKey|apiSig|incorrect/i.test(comment)) err.status = 401
  else if (/limit exceeded/i.test(comment)) err.status = 429
  else if (/access|permission|forbidden/i.test(comment)) err.status = 403
  else err.status = 502
  return err
}

async function callCF(url) {
  return throttled(async () => {
    const res = await fetch(url)
    const body = await res.json().catch(() => null)
    if (!body || body.status !== 'OK') throw cfError(body?.comment, res.status)
    return body.result
  })
}

// ---------- 1) البيانات العامة: من غير key ----------
export function fetchSubmissions(handle) {
  return callCF(`${CF_BASE}/user.status?handle=${encodeURIComponent(handle)}`)
}

// ---------- 2) طلبات موقّعة (للجيمات وشيتات الجروبات) ----------
function signedUrl(creds, method, params = {}) {
  const all = { ...params, apiKey: creds.apiKey, time: Math.floor(Date.now() / 1000) }
  const query = Object.entries(all)
    .sort(([a], [b]) => (a < b ? -1 : 1)) // ترتيب أبجدي بالاسم
    .map(([k, v]) => `${k}=${v}`)
    .join('&')
  const rand = randomBytes(3).toString('hex') // 6 حروف
  const hash = createHash('sha512')
    .update(`${rand}/${method}?${query}#${creds.apiSecret}`)
    .digest('hex')
  return `${CF_BASE}/${method}?${query}&apiSig=${rand}${hash}`
}

// user.status بس موقّع بالـ key (ممكن يرجّع حاجات زيادة عن النسخة العامة)
export function fetchSignedUserStatus(creds, handle) {
  return callCF(signedUrl(creds, 'user.status', { handle }))
}

// كل submissions اليوزر جوه contest واحد (gym أو mashup أو sheet في جروب)
export async function fetchContestSubmissions(creds, handle, contestId, group = null) {
  const subs = await callCF(signedUrl(creds, 'contest.status', { contestId, handle }))
  return subs.map(s => ({ ...s, _group: group }))
}

// أرقام كل contests في جروب
export async function listGroupContests(creds, groupCode) {
  const contests = await callCF(signedUrl(creds, 'contest.list', { groupCode }))
  return contests.map(c => c.id)
}

// submissions اليوزر في الشيتات: user.status الموقّع متفلتر على contests الجروب
// (contest.status مش بيشوف contests الجروبات للـ participants)
export async function fetchGroupSubmissions(creds, handle, sheets) {
  const byContest = new Map() // contestId -> group|null
  for (const s of sheets) {
    if (s.contestId) { if (!byContest.has(s.contestId)) byContest.set(s.contestId, s.group ?? null) }
    else if (s.group) for (const id of await listGroupContests(creds, s.group)) byContest.set(id, s.group)
  }
  const all = await fetchSignedUserStatus(creds, handle)
  return all
    .filter(s => byContest.has(s.problem?.contestId))
    .map(s => ({ ...s, _group: byContest.get(s.problem.contestId) }))
}

// ---------- 3) حوّل submissions لـ problems ----------
export function groupByProblem(submissions) {
  const map = new Map()

  for (const s of submissions) {
    const p = s.problem
    if (p.contestId == null) continue // مسائل مالهاش contestId (زي acmsguru) بنتخطاها

    const id = `${p.contestId}${p.index}` // نفس الـ id اللي الفرونت بيعرضه
    let entry = map.get(id)

    if (!entry) {
      entry = {
        id,
        contestId: p.contestId,
        index: p.index,
        name: p.name,
        rating: p.rating ?? 0, // gym غالبًا من غير rating → الفرونت بيعرض "—"
        tags: p.tags ?? [],
        isGym: p.contestId >= GYM_MIN_ID,
        url: s._group
          ? `https://codeforces.com/group/${s._group}/contest/${p.contestId}/problem/${p.index}`
          : p.contestId >= GYM_MIN_ID
            ? `https://codeforces.com/gym/${p.contestId}/problem/${p.index}`
            : `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
        submissions: [],
      }
      map.set(id, entry)
    }

    entry.submissions.push({
      id: s.id,
      language: s.programmingLanguage,
      verdict: s.verdict ?? 'TESTING', // لسه في الطابور → من غير الـ default الفرونت هيكراش
      date: new Date(s.creationTimeSeconds * 1000).toISOString(),
    })
  }

  return [...map.values()].map(p => {
    p.submissions.sort((a, b) => new Date(b.date) - new Date(a.date))
    return { ...p, attempts: p.submissions.length, lastAttempt: p.submissions[0].date }
  })
}
