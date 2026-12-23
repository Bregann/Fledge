/** January is 0, as in JavaScript's own dates */
export const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** The month before or after, round the end of the year */
export const moveMonth = (month: number, by: number): number => (month + by + 12) % 12

export const currentMonth = (): number => new Date().getMonth()
