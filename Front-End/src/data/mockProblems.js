// Mock data shaped around the Codeforces API. Replace this file with API data later.
const daysAgo = (days, hour = 14) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 20, 0, 0)
  return date.toISOString()
}

export const initialProblems = [
  {
    id: '4A', contestId: 4, index: 'A', name: 'Watermelon', rating: 800,
    tags: ['math', 'implementation'], attempts: 5, lastAttempt: daysAgo(1),
    revisedAt: null, notes: '',
    submissions: [
      { id: 501, date: daysAgo(1, 18), verdict: 'OK', language: 'GNU C++17' },
      { id: 498, date: daysAgo(1, 17), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 490, date: daysAgo(4), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 477, date: daysAgo(12), verdict: 'COMPILATION_ERROR', language: 'GNU C++17' },
      { id: 462, date: daysAgo(20), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '71A', contestId: 71, index: 'A', name: 'Way Too Long Words', rating: 800,
    tags: ['strings'], attempts: 3, lastAttempt: daysAgo(2), revisedAt: null, notes: '',
    submissions: [
      { id: 4901, date: daysAgo(2), verdict: 'OK', language: 'GNU C++20' },
      { id: 4890, date: daysAgo(2, 11), verdict: 'WRONG_ANSWER', language: 'GNU C++20' },
      { id: 4702, date: daysAgo(40), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '158A', contestId: 158, index: 'A', name: 'Next Round', rating: 800,
    tags: ['implementation'], attempts: 2, lastAttempt: daysAgo(5), revisedAt: null, notes: '',
    submissions: [
      { id: 8821, date: daysAgo(5), verdict: 'OK', language: 'GNU C++17' },
      { id: 8810, date: daysAgo(5, 10), verdict: 'RUNTIME_ERROR', language: 'GNU C++17' }
    ]
  },
  {
    id: '231A', contestId: 231, index: 'A', name: 'Team', rating: 800,
    tags: ['brute force', 'implementation'], attempts: 4, lastAttempt: daysAgo(9), revisedAt: null, notes: '',
    submissions: [
      { id: 1201, date: daysAgo(9), verdict: 'OK', language: 'GNU C++17' },
      { id: 1198, date: daysAgo(9, 12), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 1150, date: daysAgo(25), verdict: 'TIME_LIMIT_EXCEEDED', language: 'GNU C++17' },
      { id: 1101, date: daysAgo(60), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '50A', contestId: 50, index: 'A', name: ' domino piling', rating: 800,
    tags: ['math', 'greedy'], attempts: 1, lastAttempt: daysAgo(18), revisedAt: null, notes: '',
    submissions: [{ id: 7001, date: daysAgo(18), verdict: 'OK', language: 'GNU C++20' }]
  },
  {
    id: '4B', contestId: 4, index: 'B', name: 'Before an Exam', rating: 1200,
    tags: ['greedy', 'implementation'], attempts: 6, lastAttempt: daysAgo(32), revisedAt: null, notes: '',
    submissions: [
      { id: 710, date: daysAgo(32), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 708, date: daysAgo(32, 13), verdict: 'OK', language: 'GNU C++17' },
      { id: 690, date: daysAgo(35), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 688, date: daysAgo(35, 12), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 601, date: daysAgo(55), verdict: 'TIME_LIMIT_EXCEEDED', language: 'GNU C++17' },
      { id: 590, date: daysAgo(65), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '230B', contestId: 230, index: 'B', name: 'T-primes', rating: 1300,
    tags: ['math', 'number theory'], attempts: 4, lastAttempt: daysAgo(75), revisedAt: null, notes: '',
    submissions: [
      { id: 8001, date: daysAgo(75), verdict: 'OK', language: 'GNU C++20' },
      { id: 7999, date: daysAgo(75, 10), verdict: 'WRONG_ANSWER', language: 'GNU C++20' },
      { id: 7888, date: daysAgo(90), verdict: 'WRONG_ANSWER', language: 'GNU C++17' },
      { id: 7800, date: daysAgo(100), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '489B', contestId: 489, index: 'B', name: 'BerSU Ball', rating: 1200,
    tags: ['two pointers', 'greedy', 'sortings'], attempts: 2, lastAttempt: daysAgo(130), revisedAt: daysAgo(2), notes: 'Remember to sort both arrays first. Then use two pointers to match the closest skill values.',
    submissions: [
      { id: 9001, date: daysAgo(130), verdict: 'OK', language: 'GNU C++17' },
      { id: 8990, date: daysAgo(130, 11), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '706B', contestId: 706, index: 'B', name: 'Interesting drink', rating: 1100,
    tags: ['binary search', 'implementation'], attempts: 3, lastAttempt: daysAgo(210), revisedAt: daysAgo(8), notes: 'Can solve with lower_bound after sorting the prices.',
    submissions: [
      { id: 9101, date: daysAgo(210), verdict: 'OK', language: 'GNU C++20' },
      { id: 9090, date: daysAgo(210, 11), verdict: 'WRONG_ANSWER', language: 'GNU C++20' },
      { id: 9080, date: daysAgo(220), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  },
  {
    id: '580A', contestId: 580, index: 'A', name: 'Kefa and First Steps', rating: 1100,
    tags: ['dp', 'implementation'], attempts: 2, lastAttempt: daysAgo(260), revisedAt: daysAgo(30), notes: '',
    submissions: [
      { id: 9201, date: daysAgo(260), verdict: 'OK', language: 'GNU C++17' },
      { id: 9190, date: daysAgo(260, 10), verdict: 'WRONG_ANSWER', language: 'GNU C++17' }
    ]
  }
]
