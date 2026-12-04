import { describe, expect, it } from 'vitest'
import {
  DEFAULT_GUEST_NAME,
  calculateCountdown,
  computeDeterministicRsvpId,
  generateRsvpKey,
  parseGuestContext,
  rsvpSchema,
  sanitizeGuestName
} from '~/utils/wedding'

describe('Wedding Domain Pure Utilities (CONTEXT.md §5 & §6)', () => {
  describe('Wedding Invariant 3: Safe Guest Parameter Parsing & XSS Guard', () => {
    it('mengembalikan fallback "Tamu Undangan" jika query kosong, spasi, atau hanya berisi karakter ilegal', () => {
      expect(sanitizeGuestName(undefined)).toBe(DEFAULT_GUEST_NAME)
      expect(sanitizeGuestName('')).toBe(DEFAULT_GUEST_NAME)
      expect(sanitizeGuestName('   ')).toBe(DEFAULT_GUEST_NAME)
      expect(sanitizeGuestName('<>"/\\&')).toBe(DEFAULT_GUEST_NAME)
    })

    it('menyanitasi payload injeksi HTML/XSS dan memetakan flag VIP serta kode undangan', () => {
      const ctx = parseGuestContext({
        to: '  <script>alert("xss")</script>Bpk. Hendra & Ibu  ',
        vip: '1',
        code: 'INV-2026<bad>'
      })

      expect(ctx.guestName).toBe('scriptalert(xss)scriptBpk. Hendra  Ibu')
      expect(ctx.guestName).not.toMatch(/[<>"/\\&]/)
      expect(ctx.isVip).toBe(true)
      expect(ctx.invitationCode).toBe('INV-2026bad')
    })

    it('menangani array query string dan nilai non-VIP dengan aman', () => {
      const ctx = parseGuestContext({
        to: ['Siti Aminah', 'Cadangan'],
        vip: 'false'
      })

      expect(ctx.guestName).toBe('Siti Aminah')
      expect(ctx.isVip).toBe(false)
      expect(ctx.invitationCode).toBeUndefined()
    })
  })

  describe('Wedding Invariant 2: Deterministic Countdown Calculation', () => {
    it('menghitung selisih hari, jam, menit, dan detik secara presisi untuk waktu masa depan', () => {
      const now = new Date('2026-12-18T06:29:15.000Z')
      const target = '2026-12-20T08:00:00.000Z' // +2 hari, 1 jam, 30 menit, 45 detik

      const res = calculateCountdown(target, now)
      expect(res).toEqual({
        days: 2,
        hours: 1,
        minutes: 30,
        seconds: 45,
        isPassed: false
      })
    })

    it('mengembalikan isPassed=true dan nol penuh saat waktu acara sudah lewat atau input tanggal rusak', () => {
      const now = new Date('2026-12-21T00:00:00.000Z')
      const passedRes = calculateCountdown('2026-12-20T08:00:00.000Z', now)
      expect(passedRes).toEqual({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        isPassed: true
      })

      const invalidRes = calculateCountdown('not-a-valid-date', now)
      expect(invalidRes.isPassed).toBe(true)
      expect(invalidRes.days).toBe(0)
    })
  })

  describe('Wedding Invariant 4 & Input Validation (rsvpSchema + Idempotency)', () => {
    it('meloloskan payload RSVP valid dan menolak batas ekstrem / spasi kosong', () => {
      const valid = rsvpSchema.safeParse({
        guestName: '  Dian Adi  ',
        attendance: 'ATTENDING',
        totalGuests: '3',
        message: '  Semoga samawa selalu!  '
      })
      expect(valid.success).toBe(true)
      if (valid.success) {
        expect(valid.data.guestName).toBe('Dian Adi')
        expect(valid.data.totalGuests).toBe(3)
      }

      const tooManyGuests = rsvpSchema.safeParse({
        guestName: 'Dian',
        attendance: 'ATTENDING',
        totalGuests: 6,
        message: 'Selamat menempuh hidup baru!'
      })
      expect(tooManyGuests.success).toBe(false)

      const whitespaceOnlyName = rsvpSchema.safeParse({
        guestName: '   ',
        attendance: 'UNCERTAIN',
        totalGuests: 1,
        message: 'Doa terbaik'
      })
      expect(whitespaceOnlyName.success).toBe(false)
    })

    it('menghasilkan kunci dan ID deterministik bebas tabrakan spasi/huruf besar-kecil', () => {
      const k1 = generateRsvpKey('Romeo Montague', 'Selamat   Bahagia!')
      const k2 = generateRsvpKey('  romeo   montague ', 'selamat bahagia! ')
      expect(k1).toBe(k2)
      expect(computeDeterministicRsvpId(k1)).toBe(computeDeterministicRsvpId(k2))
      expect(computeDeterministicRsvpId(k1)).toMatch(/^rsvp-\d+$/)
    })
  })
})
