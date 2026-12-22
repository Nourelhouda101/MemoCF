// test.mjs  →  node test.mjs
import { createHash, randomBytes } from 'node:crypto'

const creds = { apiKey: '0a4daa81fb313b05917f153aa36b019c387af21b', apiSecret: '2c20d42b72505b572e82a5485c541ea3d6e9884e' }
const GROUP = 'u3Ii79X3NY'      // كود جروب أسيوط
const HANDLE = '-NourElhouda-'

function signed(method, params) {
  const all = { ...params, apiKey: creds.apiKey, time: Math.floor(Date.now() / 1000) }
  const q = Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('&')
  const rand = randomBytes(3).toString('hex')
  const h = createHash('sha512').update(`${rand}/${method}?${q}#${creds.apiSecret}`).digest('hex')
  return `https://codeforces.com/api/${method}?${q}&apiSig=${rand}${h}`
}
const call = async (m, p) => { const r = await fetch(signed(m, p)); return r.json() }

const list = await call('contest.list', { groupCode: GROUP })
console.log('contest.list:', list.status, list.comment ?? list.result?.length)
if (list.status !== 'OK') process.exit(1)

console.log('1) contest.status + handle      →', JSON.stringify(await call('contest.status', { contestId: id, handle: HANDLE })).slice(0, 300))
await new Promise(r => setTimeout(r, 2200))
console.log('2) contest.status بدون handle   →', JSON.stringify(await call('contest.status', { contestId: id, count: 5 })).slice(0, 300))
await new Promise(r => setTimeout(r, 2200))
console.log('3) contest.status + asManager   →', JSON.stringify(await call('contest.status', { contestId: id, asManager: true, count: 5 })).slice(0, 300))
const wait = () => new Promise(r => setTimeout(r, 2200))
const ids = list.result.map(c => c.id)
const short = o => JSON.stringify(o).slice(0, 250)

// A) كل الـ 5 contests مش بس الأول
for (const cid of ids) {
  await wait()
  const r = await call('contest.status', { contestId: cid, handle: HANDLE })
  console.log(`A) contest.status ${cid} →`, r.status, r.comment ?? `${r.result.length} subs`)
}

// B) user.status موقّع: هل فيه submissions من الجروب؟
await wait()
const us = await call('user.status', { handle: HANDLE })
console.log('B) user.status موقّع →', us.status, us.comment ?? `${us.result.length} subs`)
if (us.status === 'OK') {
  const hit = us.result.filter(s => ids.includes(s.contestId))
  console.log('   منهم من contests الجروب:', hit.length)
}

// C) contest.standings
await wait()
const st = await call('contest.standings', { contestId: ids[0], handles: HANDLE, showUnofficial: true })
console.log('C) contest.standings →', short(st))

// D) تفاصيل contest.list نفسها (الـ type والـ phase)
console.log('D) أول contest:', short(list.result[0]))