import { describe, expect, it } from 'vitest'
import { useTopsis } from '../useTopsis'
import type { Alternative, Criterion } from '~/types/topsis'

// Dataset bawaan app/pages/portofolio/topsis.vue: regression guard untuk demo halaman.
const criteria: Criterion[] = [
  { id: 'c1', name: 'Korelasi', weight: 0.25, impact: 'benefit', vetoThreshold: null },
  { id: 'c2', name: 'R-Squared', weight: 0.25, impact: 'benefit', vetoThreshold: null },
  { id: 'c3', name: 'RMSE', weight: 0.25, impact: 'cost', vetoThreshold: null },
  { id: 'c4', name: 'Akurasi (%)', weight: 0.25, impact: 'benefit', vetoThreshold: null }
]
const alternatives: Alternative[] = [
  { id: 'a1', name: 'Model A', values: [0.79, 0.62, 1.25, 60.89] },
  { id: 'a2', name: 'Model B', values: [0.66, 0.44, 2.89, 63.07] },
  { id: 'a3', name: 'Model C', values: [0.56, 0.31, 1.57, 62.87] },
  { id: 'a4', name: 'Model D', values: [0.82, 0.67, 2.68, 70.19] },
  { id: 'a5', name: 'Model E', values: [0.75, 0.56, 1.30, 80.39] }
]

describe('Halaman TOPSIS: dataset bawaan', () => {
  const { calculate } = useTopsis()

  it('menghasilkan peringkat lengkap 1..5 dengan skor 0..1', () => {
    const res = calculate(criteria, alternatives)
    expect(res.state).toBe('READY_AND_RANKED')
    expect(res.rankedAlternatives.map(r => r.rank)).toEqual([1, 2, 3, 4, 5])
    for (const r of res.rankedAlternatives) {
      expect(r.score).toBeGreaterThanOrEqual(0)
      expect(r.score).toBeLessThanOrEqual(1)
    }
    expect(res.bestAlternative?.name).toBe(res.rankedAlternatives[0]?.name)
  })

  it('veto Akurasi < 65 menyingkirkan Model A, B, C dari posisi terbaik', () => {
    const vetoed = criteria.map(c => (c.id === 'c4' ? { ...c, vetoThreshold: 65 } : c))
    const res = calculate(vetoed, alternatives)
    expect(['Model D', 'Model E']).toContain(res.bestAlternative?.name)
    const flagged = res.rankedAlternatives.filter(r => r.isVetoed).map(r => r.name).sort()
    expect(flagged).toEqual(['Model A', 'Model B', 'Model C'])
    expect(res.rankedAlternatives.slice(-3).every(r => r.isVetoed)).toBe(true)
  })

  it('sel kosong (NaN dari input halaman) menurunkan status ke INVALID_PARAMETERS', () => {
    const broken = alternatives.map((a, i) => (i === 0 ? { ...a, values: [Number.NaN, 0.62, 1.25, 60.89] } : a))
    expect(calculate(criteria, broken).state).toBe('INVALID_PARAMETERS')
  })
})
