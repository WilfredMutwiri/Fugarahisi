import type { TFunction } from 'i18next'

export const DAY = 24 * 60 * 60 * 1000

/** Locale used for Intl formatting. */
export function intlLocale(lang: string | undefined) {
  return lang?.startsWith('sw') ? 'sw-KE' : 'en-KE'
}

export function isoDate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function today() {
  return isoDate(new Date())
}

/** ISO date `n` days from today (negative for the past). */
export function daysFromToday(n: number) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  return isoDate(new Date(d.getTime() + n * DAY))
}

/** Whole days from today until `iso` (negative when in the past). */
export function daysUntil(iso: string) {
  const a = new Date(today() + 'T12:00:00').getTime()
  const b = new Date(iso + 'T12:00:00').getTime()
  return Math.round((b - a) / DAY)
}

export function formatDate(iso: string, lang: string | undefined, opts?: Intl.DateTimeFormatOptions) {
  return new Date(iso + 'T12:00:00').toLocaleDateString(
    intlLocale(lang),
    opts ?? { day: 'numeric', month: 'short', year: 'numeric' },
  )
}

export function formatShortDate(iso: string, lang: string | undefined) {
  return formatDate(iso, lang, { day: 'numeric', month: 'short' })
}

export function formatNumber(n: number, lang: string | undefined, maxFrac = 0) {
  return n.toLocaleString(intlLocale(lang), { maximumFractionDigits: maxFrac })
}

export function formatKES(n: number, lang: string | undefined) {
  return `KES ${formatNumber(Math.round(n), lang)}`
}

export function dueLabel(iso: string, t: TFunction) {
  const d = daysUntil(iso)
  if (d === 0) return t('due.today')
  if (d === 1) return t('due.tomorrow')
  if (d > 1) return t('due.inDays', { count: d })
  return t('due.overdue', { count: -d })
}

export function ageLabel(dob: string, t: TFunction) {
  const months = Math.max(0, Math.floor(-daysUntil(dob) / 30.44))
  if (months >= 24) return t('animals.ageYears', { count: Math.floor(months / 12) })
  return t('animals.ageMonths', { count: months })
}

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}
