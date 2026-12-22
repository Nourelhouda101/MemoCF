const HANDLE = '-NourElhouda-'
const r = await (await fetch(`https://codeforces.com/api/user.status?handle=${HANDLE}`)).json()
const subs = r.result
const all = new Set(), ok = new Set()
let noContest = 0, gym = 0
for (const s of subs) {
  const p = s.problem
  if (p.contestId == null) { noContest++; continue }
  const id = `${p.contestId}${p.index}`
  all.add(id)
  if (s.verdict === 'OK') ok.add(id)
  if (p.contestId >= 100000) gym++
}
console.log('submissions:', subs.length, '| unique:', all.size, '| solved:', ok.size, '| no contestId:', noContest, '| gym subs:', gym)
const t = subs.map(s => s.creationTimeSeconds)
console.log('newest:', new Date(Math.max(...t) * 1000).toISOString(), '| oldest:', new Date(Math.min(...t) * 1000).toISOString())
console.log(subs.slice(0, 5).map(s => `${new Date(s.creationTimeSeconds * 1000).toISOString()} ${s.problem.contestId}${s.problem.index} ${s.verdict}`).join('\n'))