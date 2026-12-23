import { monthNames } from '@/helpers/ui/monthHelper'

// By hand rather than with Intl: Android's JavaScript engine can lack the locale

const twoDigits = (value: number) => String(value).padStart(2, '0')

const isSameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/** "10:12" */
export const formatTime = (time: string): string => {
  const date = new Date(time)
  return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`
}

/** "23 December", or "23 December 2025" in another year */
export const formatDate = (time: string, now = new Date()): string => {
  const date = new Date(time)
  const day = `${date.getDate()} ${monthNames[date.getMonth()]}`
  return date.getFullYear() === now.getFullYear() ? day : `${day} ${date.getFullYear()}`
}

/** "10:12" for today, otherwise "10:12 on 22 December" */
export const formatWhen = (time: string, now = new Date()): string => isSameDay(new Date(time), now) ? formatTime(time) : `${formatTime(time)} on ${formatDate(time, now)}`

/** "23 December, 10:12 to 12:40" */
export const formatSpan = (startedAt: string, endedAt: string | null, now = new Date()): string => {
  const start = `${formatDate(startedAt, now)}, ${formatTime(startedAt)}`

  if (endedAt === null) {
    return `${start} onwards`
  }

  return isSameDay(new Date(startedAt), new Date(endedAt)) ? `${start} to ${formatTime(endedAt)}` : `${start} to ${formatWhen(endedAt, now)}`
}
