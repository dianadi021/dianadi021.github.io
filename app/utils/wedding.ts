import { z } from 'zod'
import type {
  CountdownCalculatorFn,
  CountdownTimeRemaining,
  GuestContext,
  GuestParameterParserFn,
  RsvpEntryRecord
} from '~/types/wedding'

export const DEFAULT_GUEST_NAME = 'Tamu Undangan'
const UNSAFE_HTML_CHARS_REGEX = /[<>"/\\&]/g

export const rsvpSchema = z.object({
  guestName: z.string().trim().min(2, 'Nama minimal 2 karakter'),
  attendance: z.enum(['ATTENDING', 'NOT_ATTENDING', 'UNCERTAIN']),
  totalGuests: z.coerce.number().int().min(1, 'Jumlah tamu minimal 1').max(5, 'Jumlah tamu maksimal 5'),
  message: z.string().trim().min(3, 'Ucapan minimal 3 karakter').max(500, 'Ucapan maksimal 500 karakter')
})

/**
 * Sanitasi nama tamu dari karakter HTML/injeksi (Wedding Invariant 3).
 */
export const sanitizeGuestName = (rawParam: string | readonly string[] | null | undefined): string => {
  const candidate = Array.isArray(rawParam) ? rawParam[0] : rawParam
  if (typeof candidate !== 'string') {
    return DEFAULT_GUEST_NAME
  }
  const cleaned = candidate.replace(UNSAFE_HTML_CHARS_REGEX, '').trim()
  return cleaned !== '' ? cleaned : DEFAULT_GUEST_NAME
}

/**
 * Implementasi kontrak GuestParameterParserFn (Wedding Invariant 3).
 */
export const parseGuestContext: GuestParameterParserFn = (searchParams) => {
  const guestName = sanitizeGuestName(searchParams.to)
  const rawVip = Array.isArray(searchParams.vip) ? searchParams.vip[0] : searchParams.vip
  const isVip = rawVip === 'true' || rawVip === '1'
  const rawCode = Array.isArray(searchParams.code) ? searchParams.code[0] : searchParams.code
  const cleanedCode = typeof rawCode === 'string' ? rawCode.replace(UNSAFE_HTML_CHARS_REGEX, '').trim() : ''

  return {
    guestName,
    isVip,
    invitationCode: cleanedCode !== '' ? cleanedCode : undefined
  } satisfies GuestContext
}

/**
 * Implementasi kontrak CountdownCalculatorFn secara deterministik & murni.
 */
export const calculateCountdown: CountdownCalculatorFn = (targetDateIso, nowInstance): CountdownTimeRemaining => {
  const targetMs = new Date(targetDateIso).getTime()
  const nowMs = nowInstance.getTime()

  if (!Number.isFinite(targetMs) || !Number.isFinite(nowMs) || targetMs - nowMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPassed: true
    }
  }

  const diff = targetMs - nowMs
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPassed: false
  }
}

/**
 * Kunci normalisasi idempotensi buku tamu (Wedding Invariant 4).
 */
export const generateRsvpKey = (name: string, message: string): string =>
  `rsvp_${name.trim().toLowerCase().replace(/\s+/g, '_')}_${message.trim().toLowerCase().replace(/\s+/g, '_')}`

/**
 * Hash deterministik ID RSVP (Wedding Invariant 4).
 */
export const computeDeterministicRsvpId = (payloadKey: string): string => {
  let hash = 0
  for (let i = 0; i < payloadKey.length; i++) {
    hash = ((hash << 5) - hash) + payloadKey.charCodeAt(i)
    hash |= 0
  }
  return `rsvp-${Math.abs(hash)}`
}

/**
 * Cek duplikasi entri buku tamu berdasarkan kunci idempotensi (Wedding Invariant 4).
 */
export const isDuplicateRsvp = (
  entries: readonly Pick<RsvpEntryRecord, 'guestName' | 'message'>[],
  guestName: string,
  message: string
): boolean => {
  const payloadKey = generateRsvpKey(guestName, message)
  return entries.some(entry => generateRsvpKey(entry.guestName, entry.message) === payloadKey)
}
