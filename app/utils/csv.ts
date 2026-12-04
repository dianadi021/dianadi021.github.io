import type { Criterion, RankedAlternative } from '~/types/topsis'

/**
 * Mitigasi CSV Formula Injection (CWE-1236) & quote escaping standar RFC 4180.
 */
export const sanitizeCsvCell = (val: unknown): string => {
  const str = String(val ?? '')
  const escaped = str.replaceAll('"', '""')
  return /^[=+\-@\t\r]/.test(str) ? `"'${escaped}"` : `"${escaped}"`
}

/**
 * Bangun string CSV hasil pemeringkatan TOPSIS lengkap dengan BOM UTF-8.
 */
export const buildTopsisCsv = (
  criteria: readonly Criterion[],
  results: readonly RankedAlternative[]
): string => {
  const hasVeto = criteria.some((c) => c.vetoThreshold !== undefined && c.vetoThreshold !== null)
  const header = [
    'Peringkat',
    'Alternatif',
    ...(hasVeto ? ['Status Kelayakan'] : []),
    ...criteria.map((criterion) => criterion.name),
    'Skor TOPSIS'
  ]

  const rows = results.map((result) => [
    result.rank,
    result.name,
    ...(hasVeto ? [result.isVetoed ? `VETO (${(result.vetoReasons ?? []).join('; ')})` : 'LAYAK'] : []),
    ...result.values,
    result.score.toFixed(8)
  ])

  const csvBody = [header, ...rows].map((row) => row.map(sanitizeCsvCell).join(',')).join('\r\n')
  return `\uFEFF${csvBody}`
}
