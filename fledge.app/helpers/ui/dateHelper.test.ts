import { formatDate, formatSpan, formatTime, formatWhen } from '@/helpers/ui/dateHelper'
import { describe, expect, it } from 'vitest'

// Local times, as the formats are too
const at = (day: number, hour: number, minute = 0, year = 2026) => new Date(year, 11, day, hour, minute).toISOString()
const now = new Date(2026, 11, 23, 15)

describe('dates and times', () => {
  it('are written the British way', () => {
    expect(formatTime(at(23, 9, 5))).toBe('09:05')
    expect(formatDate(at(3, 9), now)).toBe('3 December')
    expect(formatDate(at(3, 9, 0, 2025), now)).toBe('3 December 2025')
  })

  it('only give the day when it is not today', () => {
    expect(formatWhen(at(23, 10, 12), now)).toBe('10:12')
    expect(formatWhen(at(22, 10, 12), now)).toBe('10:12 on 22 December')
  })

  it('describe how long a trip was', () => {
    expect(formatSpan(at(23, 10, 12), at(23, 12, 40), now)).toBe('23 December, 10:12 to 12:40')
    expect(formatSpan(at(22, 22), at(23, 1), now)).toBe('22 December, 22:00 to 01:00')
    expect(formatSpan(at(21, 22), at(22, 1), now)).toBe('21 December, 22:00 to 01:00 on 22 December')
    expect(formatSpan(at(23, 10, 12), null, now)).toBe('23 December, 10:12 onwards')
  })
})
