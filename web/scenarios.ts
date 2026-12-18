export const claims = [
  {
    text: 'The campus library is open on Sundays.',
    evidence: [
      ['Library calendar', 'Sunday hours run from 10 am to 4 pm.', true],
      ['Student newspaper', 'Weekend opening now includes Sundays.', true],
      ['Campus handbook', 'The library closes on Sundays.', false],
    ],
  },
  {
    text: 'The robotics final has moved to Hall B.',
    evidence: [
      ['Team bulletin', 'Finalists should report to Hall B.', true],
      ['Event schedule', 'The final is still listed in Hall A.', false],
      ['Venue desk', 'Hall B is closed for maintenance.', false],
    ],
  },
  {
    text: 'The bridge is open tonight.',
    evidence: [
      ['Old photo', 'Last year · Open', true],
      ['Traffic police', '11:38 pm · Closed', false],
      ['River patrol', '11:41 pm · Flooded', false],
    ],
  },
] as const
export function verdict(index: number, active: boolean[]) {
  const sources = claims[index].evidence.filter((_, i) => active[i])
  const supporting = sources.filter((s) => s[2]).length
  if (sources.length < 2) return ['Unverified', 'Select at least two independent sources.']
  if (supporting === sources.length) return ['Supported', 'The selected sources agree with the claim.']
  if (!supporting) return ['Contradicted', 'All selected sources contradict the claim.']
  return ['Conflicting', 'Sources disagree. Check their dates and independence.']
}
export const tasks = ['Code', 'Text', 'Vision'] as const
export const workers = [
  { name: 'Code specialist', accepts: ['Code'] },
  { name: 'Text specialist', accepts: ['Text'] },
  { name: 'Multimodal', accepts: ['Vision', 'Text', 'Code'] },
]
export function route(index: number, online: boolean[]) {
  const matches = workers
    .map((w, i) => (w.accepts.includes(tasks[index]) ? i : -1))
    .filter((i) => i >= 0)
  const target = matches.find((i) => online[i])
  if (target === undefined)
    return {
      target,
      title: 'No compatible worker',
      detail: 'Request stopped. Restore a compatible worker to try again.',
    }
  const fallback = target !== matches[0]
  return {
    target,
    title: (fallback ? 'Retry on ' : 'Routed to ') + workers[target].name,
    detail: fallback
      ? 'The primary worker failed. The next compatible worker takes the request.'
      : 'The first compatible worker is available.',
  }
}
