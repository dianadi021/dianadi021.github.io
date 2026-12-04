import { describe, it, expect } from 'vitest'
import { useTopsis } from '../useTopsis'
import { buildTopsisCsv, sanitizeCsvCell } from '~/utils/csv'
import type { Criterion, Alternative } from '~/types/topsis'

describe('useTopsis Composable & CSV Export Security', () => {
  const { calculate } = useTopsis()

  it('mengembalikan status INSUFFICIENT_DATA jika kriteria < 1 atau alternatif < 2', () => {
    const emptyCriteria: Criterion[] = []
    const singleAlternative: Alternative[] = [{ id: 'a1', name: 'Alt 1', values: [10] }]

    const res1 = calculate(emptyCriteria, singleAlternative)
    expect(res1.state).toBe('INSUFFICIENT_DATA')
    expect(res1.bestAlternative).toBeNull()
    expect(res1.rankedAlternatives).toHaveLength(0)

    const singleCriteria: Criterion[] = [{ id: 'c1', name: 'Kriteria 1', weight: 1, impact: 'benefit' }]
    const res2 = calculate(singleCriteria, singleAlternative)
    expect(res2.state).toBe('INSUFFICIENT_DATA')
  })

  it('mengembalikan status INVALID_PARAMETERS jika total bobot <= 0 atau ada bobot negatif', () => {
    const criteriaWithZeroWeight: Criterion[] = [
      { id: 'c1', name: 'Kriteria 1', weight: 0, impact: 'benefit' }
    ]
    const alternatives: Alternative[] = [
      { id: 'a1', name: 'Alt 1', values: [10] },
      { id: 'a2', name: 'Alt 2', values: [20] }
    ]

    const res1 = calculate(criteriaWithZeroWeight, alternatives)
    expect(res1.state).toBe('INVALID_PARAMETERS')

    const criteriaWithNegativeWeight: Criterion[] = [
      { id: 'c1', name: 'Kriteria 1', weight: -2, impact: 'benefit' }
    ]
    const res2 = calculate(criteriaWithNegativeWeight, alternatives)
    expect(res2.state).toBe('INVALID_PARAMETERS')
  })

  it('mengembalikan status INVALID_PARAMETERS jika matriks memuat nilai non-finite', () => {
    const criteria: Criterion[] = [{ id: 'c1', name: 'Kriteria 1', weight: 1, impact: 'benefit' }]
    const alternatives: Alternative[] = [
      { id: 'a1', name: 'Alt 1', values: [Number.NaN] },
      { id: 'a2', name: 'Alt 2', values: [20] }
    ]

    const res = calculate(criteria, alternatives)
    expect(res.state).toBe('INVALID_PARAMETERS')
    expect(res.errorMessage).toContain('non-angka')
  })

  it('mengembalikan status INVALID_PARAMETERS jika norma kolom bernilai nol (zero-divisor guard)', () => {
    const criteria: Criterion[] = [{ id: 'c1', name: 'Kriteria 1', weight: 1, impact: 'benefit' }]
    const alternatives: Alternative[] = [
      { id: 'a1', name: 'Alt 1', values: [0] },
      { id: 'a2', name: 'Alt 2', values: [0] }
    ]

    const res = calculate(criteria, alternatives)
    expect(res.state).toBe('INVALID_PARAMETERS')
    expect(res.errorMessage).toContain('Norma kolom kriteria bernilai nol')
  })

  it('berhasil menghitung peringkat TOPSIS standar dengan status READY_AND_RANKED', () => {
    const criteria: Criterion[] = [
      { id: 'c1', name: 'Korelasi', weight: 0.25, impact: 'benefit' },
      { id: 'c2', name: 'R-Squared', weight: 0.25, impact: 'benefit' },
      { id: 'c3', name: 'RMSE', weight: 0.25, impact: 'cost' },
      { id: 'c4', name: 'Akurasi', weight: 0.25, impact: 'benefit' }
    ]

    const alternatives: Alternative[] = [
      { id: 'a1', name: 'Model A', values: [0.79, 0.62, 1.25, 60.89] },
      { id: 'a2', name: 'Model B', values: [0.66, 0.44, 2.89, 63.07] },
      { id: 'a3', name: 'Model C', values: [0.56, 0.31, 1.57, 62.87] },
      { id: 'a4', name: 'Model D', values: [0.82, 0.67, 2.68, 70.19] },
      { id: 'a5', name: 'Model E', values: [0.75, 0.56, 1.30, 80.39] }
    ]

    const res = calculate(criteria, alternatives)
    expect(res.state).toBe('READY_AND_RANKED')
    expect(res.rankedAlternatives).toHaveLength(5)
    expect(res.bestAlternative).not.toBeNull()
    expect(res.rankedAlternatives[0]?.rank).toBe(1)
    expect(res.rankedAlternatives[4]?.rank).toBe(5)

    for (const alt of res.rankedAlternatives) {
      expect(alt.score).toBeGreaterThanOrEqual(0)
      expect(alt.score).toBeLessThanOrEqual(1)
      expect(alt.isVetoed).toBe(false)
    }

    expect(res.rankedAlternatives[0]!.score).toBeGreaterThanOrEqual(res.rankedAlternatives[1]!.score)
  })

  it('mencegah jebakan kompensasi dengan Non-Compensatory Hard Veto Gate (benefit min & cost max)', () => {
    const criteria: Criterion[] = [
      { id: 'c1', name: 'Potensi Pasar', weight: 0.45, impact: 'benefit' },
      { id: 'c2', name: 'Keamanan Skor', weight: 0.20, impact: 'benefit', vetoThreshold: 70 },
      { id: 'c3', name: 'Biaya Server', weight: 0.35, impact: 'cost', vetoThreshold: 500 }
    ]

    const alternatives: Alternative[] = [
      // Skor pasar & biaya luar biasa, tetapi gagal ambang keamanan minimum (40 < 70)
      { id: 'imp', name: 'Opsi Hype Rentan', values: [100, 40, 100] },
      // Skor realistis dan lolos seluruh ambang batas veto
      { id: 'real', name: 'Opsi Kompromi Aman', values: [75, 85, 320] },
      // Melampaui batas maksimum biaya (650 > 500)
      { id: 'overbudget', name: 'Opsi Overbudget', values: [95, 95, 650] }
    ]

    const res = calculate(criteria, alternatives)
    expect(res.state).toBe('READY_AND_RANKED')
    expect(res.bestAlternative?.id).toBe('real')
    expect(res.rankedAlternatives[0]?.id).toBe('real')
    expect(res.rankedAlternatives[0]?.isVetoed).toBe(false)

    const hypeAlt = res.rankedAlternatives.find((a) => a.id === 'imp')!
    expect(hypeAlt.isVetoed).toBe(true)
    expect(hypeAlt.vetoReasons?.[0]).toContain('Keamanan Skor')
    // Meskipun skor mentahnya lebih tinggi dari opsi kompromi, ia tidak boleh menjadi peringkat #1
    expect(hypeAlt.score).toBeGreaterThan(res.rankedAlternatives[0]!.score)
    expect(hypeAlt.rank).toBeGreaterThan(1)
  })

  it('mengembalikan bestAlternative = null jika seluruh alternatif terkena Veto namun tetap menyajikan peringkat skor', () => {
    const criteria: Criterion[] = [
      { id: 'c1', name: 'Akurasi', weight: 0.6, impact: 'benefit', vetoThreshold: 95 },
      { id: 'c2', name: 'Latensi (ms)', weight: 0.4, impact: 'cost', vetoThreshold: 50 }
    ]
    const alternatives: Alternative[] = [
      { id: 'a1', name: 'Model X', values: [88, 40] },
      { id: 'a2', name: 'Model Y', values: [96, 120] }
    ]

    const res = calculate(criteria, alternatives)
    expect(res.state).toBe('READY_AND_RANKED')
    expect(res.bestAlternative).toBeNull()
    expect(res.rankedAlternatives.every((item) => item.isVetoed)).toBe(true)
    expect(res.summary).toContain('TIDAK ADA')
  })

  it('menangkal CSV Formula Injection (CWE-1236) dan menyertakan kolom Status Kelayakan saat Veto aktif', () => {
    expect(sanitizeCsvCell('=CMD|\' /C calc\'!A0')).toBe('"\'=CMD|\' /C calc\'!A0"')
    expect(sanitizeCsvCell('+SUM(A1:A2)')).toBe('"\'+SUM(A1:A2)"')
    expect(sanitizeCsvCell('-10+20')).toBe('"\'-10+20"')
    expect(sanitizeCsvCell('@HYPERLINK("http://evil")')).toBe('"\'@HYPERLINK(""http://evil"")"')
    expect(sanitizeCsvCell('Model "Alpha"')).toBe('"Model ""Alpha"""')

    const criteria: Criterion[] = [
      { id: 'c1', name: 'Skor', weight: 1, impact: 'benefit', vetoThreshold: 50 }
    ]
    const res = calculate(criteria, [
      { id: 'a1', name: '=EvilModel', values: [30] },
      { id: 'a2', name: 'SafeModel', values: [80] }
    ])

    const csv = buildTopsisCsv(criteria, res.rankedAlternatives)
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('"Status Kelayakan"')
    expect(csv).toContain('"\'=EvilModel"')
    expect(csv).toContain('VETO (Skor (30 < min 50))')
  })
})
