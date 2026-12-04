import type { Criterion, Alternative, RankedAlternative, TopsisCalculationResult } from '~/types/topsis'

export function useTopsis() {
  const calculate = (
    criteria: readonly Criterion[],
    alternatives: readonly Alternative[]
  ): TopsisCalculationResult => {
    const totalWeight = criteria.reduce((sum, criterion) => sum + (Number(criterion.weight) || 0), 0)

    if (criteria.length < 1 || alternatives.length < 2) {
      return {
        state: 'INSUFFICIENT_DATA',
        rankedAlternatives: [],
        bestAlternative: null,
        totalWeight,
        summary: 'Belum ada hasil. Minimal diperlukan 1 kriteria dan 2 alternatif.',
        errorMessage: 'Kriteria minimal 1 dan alternatif minimal 2.'
      }
    }

    if (totalWeight <= 0 || criteria.some((c) => Number(c.weight) < 0)) {
      return {
        state: 'INVALID_PARAMETERS',
        rankedAlternatives: [],
        bestAlternative: null,
        totalWeight,
        summary: 'Total bobot harus bernilai positif dan seluruh bobot kriteria non-negatif.',
        errorMessage: 'Bobot kriteria tidak valid.'
      }
    }

    if (
      criteria.some(
        (c) => c.vetoThreshold !== undefined && c.vetoThreshold !== null && !Number.isFinite(Number(c.vetoThreshold))
      )
    ) {
      return {
        state: 'INVALID_PARAMETERS',
        rankedAlternatives: [],
        bestAlternative: null,
        totalWeight,
        summary: 'Ambang batas veto kriteria harus berupa angka valid atau dikosongkan.',
        errorMessage: 'Ambang batas veto tidak valid.'
      }
    }

    const matrix = alternatives.map((alternative) =>
      criteria.map((_, index) => Number(alternative.values[index] ?? 0))
    )

    if (matrix.some((row) => row.some((value) => !Number.isFinite(value)))) {
      return {
        state: 'INVALID_PARAMETERS',
        rankedAlternatives: [],
        bestAlternative: null,
        totalWeight,
        summary: 'Terdapat nilai kriteria yang tidak valid atau bukan angka.',
        errorMessage: 'Matriks keputusan memuat nilai non-angka.'
      }
    }

    const norms = criteria.map((_, column) =>
      Math.sqrt(matrix.reduce((sum, row) => sum + (row[column] ?? 0) ** 2, 0))
    )

    if (norms.some((norm) => norm === 0)) {
      return {
        state: 'INVALID_PARAMETERS',
        rankedAlternatives: [],
        bestAlternative: null,
        totalWeight,
        summary: 'Terdapat kolom kriteria dengan seluruh nilai bernilai 0 sehingga tidak dapat dinormalisasi.',
        errorMessage: 'Norma kolom kriteria bernilai nol.'
      }
    }

    const normalized = matrix.map((row) =>
      row.map((value, column) => {
        const norm = norms[column] ?? 1
        const criterion = criteria[column]
        const weight = criterion ? Number(criterion.weight) : 0
        return norm === 0 ? 0 : (value / norm) * (weight / totalWeight)
      })
    )

    const idealPositive = criteria.map((criterion, column) => {
      const values = normalized.map((row) => row[column] ?? 0)
      return criterion.impact === 'benefit' ? Math.max(...values) : Math.min(...values)
    })

    const idealNegative = criteria.map((criterion, column) => {
      const values = normalized.map((row) => row[column] ?? 0)
      return criterion.impact === 'benefit' ? Math.min(...values) : Math.max(...values)
    })

    const scored = alternatives
      .map((alternative, index) => {
        const rowRaw = matrix[index] ?? []
        const rowNorm = normalized[index] ?? []
        const positiveDistance = Math.sqrt(
          rowNorm.reduce((sum, value, column) => sum + (value - (idealPositive[column] ?? 0)) ** 2, 0)
        )
        const negativeDistance = Math.sqrt(
          rowNorm.reduce((sum, value, column) => sum + (value - (idealNegative[column] ?? 0)) ** 2, 0)
        )
        const score =
          positiveDistance + negativeDistance === 0 ? 0 : negativeDistance / (positiveDistance + negativeDistance)

        const vetoReasons: string[] = []
        criteria.forEach((criterion, colIdx) => {
          if (criterion.vetoThreshold === undefined || criterion.vetoThreshold === null) return
          const threshold = Number(criterion.vetoThreshold)
          const actual = rowRaw[colIdx] ?? 0
          if (criterion.impact === 'benefit' && actual < threshold) {
            vetoReasons.push(`${criterion.name} (${actual} < min ${threshold})`)
          } else if (criterion.impact === 'cost' && actual > threshold) {
            vetoReasons.push(`${criterion.name} (${actual} > maks ${threshold})`)
          }
        })

        const isVetoed = vetoReasons.length > 0
        return {
          ...alternative,
          score,
          positiveDistance,
          negativeDistance,
          isVetoed,
          vetoReasons,
          rank: 0
        }
      })
      .sort((a, b) => {
        if (a.isVetoed !== b.isVetoed) {
          return a.isVetoed ? 1 : -1
        }
        return b.score - a.score
      })

    const rankedAlternatives: RankedAlternative[] = scored.map((item, index) => ({
      ...item,
      rank: index + 1
    }))

    const bestAlternative = rankedAlternatives.find((item) => !item.isVetoed) ?? null
    const hasAnyVetoRule = criteria.some((c) => c.vetoThreshold !== undefined && c.vetoThreshold !== null)

    const lines = [
      'RINGKASAN ANALISIS HYBRID VETO-TOPSIS',
      '=====================================',
      bestAlternative
        ? `Alternatif terbaik: ${bestAlternative.name}`
        : 'Alternatif terbaik: TIDAK ADA (seluruh alternatif tereliminasi oleh ambang batas Veto)',
      bestAlternative ? `Skor preferensi: ${bestAlternative.score.toFixed(6)}` : '',
      `Jumlah alternatif: ${alternatives.length}`,
      `Jumlah kriteria: ${criteria.length}`,
      `Total bobot: ${totalWeight.toFixed(3)} (dinormalisasi otomatis)`,
      hasAnyVetoRule ? 'Mode Veto Non-Kompensatoris: AKTIF' : '',
      '',
      'PERINGKAT',
      ...rankedAlternatives.map((item) => {
        const vetoNote = item.isVetoed ? ` [VETO / TIDAK LAYAK: ${(item.vetoReasons ?? []).join(', ')}]` : ''
        return `${item.rank}. ${item.name} — skor ${item.score.toFixed(6)}${vetoNote}`
      }),
      '',
      'Metode: Non-Compensatory Veto Gate, normalisasi vektor, pembobotan, solusi ideal positif/negatif, jarak Euclidean, lalu skor kedekatan relatif.'
    ].filter(Boolean)

    return {
      state: 'READY_AND_RANKED',
      rankedAlternatives,
      bestAlternative,
      totalWeight,
      summary: lines.join('\n')
    }
  }

  return {
    calculate
  }
}
