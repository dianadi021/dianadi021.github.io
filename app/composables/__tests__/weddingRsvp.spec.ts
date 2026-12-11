import { describe, expect, it } from 'vitest'
import { isDuplicateRsvp } from '~/utils/wedding'

const entries = [
  { guestName: 'Bima & Rara', message: 'Bahagia selalu ya!' },
  { guestName: 'Keluarga Hendra', message: 'Selamat menempuh hidup baru' }
]

describe('WeddingRsvp dedup guard (Wedding Invariant 4)', () => {
  it('mendeteksi kiriman ulang identik walau beda kapital dan spasi', () => {
    expect(isDuplicateRsvp(entries, '  bima   &  rara ', 'BAHAGIA selalu ya!  ')).toBe(true)
  })

  it('meloloskan nama sama dengan ucapan berbeda', () => {
    expect(isDuplicateRsvp(entries, 'Bima & Rara', 'Sampai jumpa di resepsi')).toBe(false)
  })

  it('meloloskan entri apa pun saat buku tamu kosong', () => {
    expect(isDuplicateRsvp([], 'Tamu', 'Halo')).toBe(false)
  })
})
