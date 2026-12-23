import { HeardBird } from '@/helpers/sounds/heardHelper'
import { makeListedSounds } from '@/helpers/sounds/listedSounds'
import { newTrip, setCount, setMethod, tickHeard } from '@/helpers/trips/tripChanges'
import { describe, expect, it } from 'vitest'
import { storyBird } from '../../.storybook/world/birds'

const heard = (code: string, changes: Partial<HeardBird> = {}): HeardBird => ({ code, best: 0.9, lastAt: 10, isCertain: true, ...changes })
const trip = newTrip(3)
const none = new Set<string>()
const place = { birds: [storyBird], usual: new Set([storyBird.code]), month: 11, foundBefore: new Map(), trip, added: none }
const list = (changes: Partial<typeof place> = {}, sounds = [heard(storyBird.code)]) => makeListedSounds(sounds, 11, { ...place, ...changes })

describe('makeListedSounds', () => {
  it('says what was heard, and how sure it is', () => {
    expect(list()).toEqual([{
      code: 'kingfisher', name: 'Kingfisher', sound: storyBird.sound, sureness: 'Very likely', note: null, isNew: true, isCalling: true, ago: 2.5, onTrip: 'no',
    }])
  })

  it('leaves out birds it is not certain of, or does not know', () => {
    expect(list({}, [heard(storyBird.code, { isCertain: false }), heard('dodo')])).toEqual([])
  })

  it('warns about a bird that is not usually there, if it knows what is', () => {
    expect(list({ usual: new Set(['wren']) })[0].note).toBe('Not usually here in December')
    expect(list({ usual: none })[0].note).toBeNull()
  })

  it('only lets them take back what they added here', () => {
    const onTrip = (changed: typeof trip, added = none) => list({ trip: changed, added })[0].onTrip
    const added = new Set([storyBird.code])
    const ticked = tickHeard(trip, storyBird.code)

    expect(onTrip(ticked)).toBe('before')
    expect(onTrip(ticked, added)).toBe('added')
    expect(onTrip(setCount(ticked, storyBird.code, 2), added)).toBe('before')
    expect(onTrip(setMethod(ticked, storyBird.code, 'Seen'), added)).toBe('before')
  })

  it('has nothing to add to without a trip', () => {
    expect(makeListedSounds([heard(storyBird.code)], 11, { ...place, trip: null })[0].onTrip).toBeNull()
  })
})
