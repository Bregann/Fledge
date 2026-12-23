/** What the model has made of one bird so far */
export interface HeardBird {
  code: string
  /** The surest the model has been, from 0 to 1 */
  best: number
  /** Seconds of listening when it last called */
  lastAt: number
  /** Heard in two windows close together. One on its own is as likely to be a creaking gate */
  isCertain: boolean
}

/** Birds that are usual here only need to sound about right. Anything else has to sound a lot like itself */
const ENOUGH_IF_USUAL = 0.35
const ENOUGH_IF_UNUSUAL = 0.6

/** Two calls further apart than this could be two different mistakes */
const CLOSE_TOGETHER = 10
const STILL_CALLING = 4

const VERY_LIKELY = 0.8
const LIKELY = 0.55

/** Adds one window's scores. Birds stay in the order they were first heard, so nothing moves as it's being pressed */
export const addScores = (heard: HeardBird[], scores: Record<string, number>, usual: ReadonlySet<string>, at: number): HeardBird[] => {
  const calling = Object.entries(scores).filter(([code, score]) => score >= (usual.has(code) ? ENOUGH_IF_USUAL : ENOUGH_IF_UNUSUAL))

  if (calling.length === 0) {
    return heard
  }

  const birds = new Map(heard.map((bird) => [bird.code, bird]))

  calling.forEach(([code, score]) => {
    const before = birds.get(code)
    const isCertain = before !== undefined && (before.isCertain || at - before.lastAt <= CLOSE_TOGETHER)

    // It joins the end of the list when it becomes certain, not where it was first suspected
    if (isCertain && !before.isCertain) {
      birds.delete(code)
    }

    birds.set(code, { code, best: Math.max(score, before?.best ?? 0), lastAt: at, isCertain })
  })

  return [...birds.values()]
}

export const listHeard = (heard: HeardBird[]): HeardBird[] => heard.filter((bird) => bird.isCertain)

export const isCalling = (bird: HeardBird, now: number): boolean => now - bird.lastAt <= STILL_CALLING

/** How sure the model is. It's never certain, and nor should the words be */
export const describeSureness = (best: number): string => {
  if (best >= VERY_LIKELY) {
    return 'Very likely'
  }

  return best >= LIKELY ? 'Likely' : 'Possible'
}

/** e.g. "0:42" or "12:05" */
export const formatListened = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
