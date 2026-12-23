import { newId } from '@/helpers/trips/newId'
import { Noticed } from '@/interfaces/Noticed'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { SightingMethod, TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'

export const HIGHEST_COUNT = 99999

const HOUR = 60 * 60 * 1000
const FORGOTTEN_AFTER = 24 * HOUR
const CARRY_ON_WITHIN = 3 * HOUR

/** Always later than the last change, even if the clock has gone back, so the server never takes a new change for an old one */
const change = (trip: TripDto, changes: Partial<TripDto>, now: Date): TripDto => ({
  ...trip,
  ...changes,
  changedAt: new Date(Math.max(now.getTime(), Date.parse(trip.changedAt) + 1)).toISOString(),
})

export const newTrip = (reserveId: number, now = new Date()): TripDto => ({
  id: newId(), reserveId, startedAt: now.toISOString(), endedAt: null, notes: '', changedAt: now.toISOString(), sightings: [], unsure: [],
})

/** How many of a bird there were. None takes it off the trip; a new one is seen, unless they say it was only heard */
export const setCount = (trip: TripDto, code: string, count: number, now = new Date()): TripDto => {
  if (count <= 0) {
    return change(trip, { sightings: trip.sightings.filter((sighting) => sighting.code !== code) }, now)
  }

  const allowed = Math.min(count, HIGHEST_COUNT)
  const isNew = !trip.sightings.some((sighting) => sighting.code === code)
  // A bird added to an old trip was found then, not today
  const added: TripSightingDto = { code, count: allowed, method: 'Seen', foundAt: trip.endedAt ?? now.toISOString() }

  return change(trip, {
    sightings: isNew
      ? [...trip.sightings, added]
      : trip.sightings.map((sighting) => sighting.code === code ? { ...sighting, count: allowed } : sighting),
  }, now)
}

export const countOf = (trip: TripDto, code: string): number => trip.sightings.find((sighting) => sighting.code === code)?.count ?? 0

/** One more or one fewer. Counted from the trip as it is, so quick taps all count */
export const addToCount = (trip: TripDto, code: string, by: number, now = new Date()): TripDto => setCount(trip, code, countOf(trip, code) + by, now)

export const setMethod = (trip: TripDto, code: string, method: SightingMethod, now = new Date()): TripDto => change(trip, {
  sightings: trip.sightings.map((sighting) => sighting.code === code ? { ...sighting, method } : sighting),
}, now)

/** Ticks a bird that was only heard. One that's on the trip already stays as it is */
export const tickHeard = (trip: TripDto, code: string, now = new Date()): TripDto =>
  countOf(trip, code) > 0 ? trip : setMethod(setCount(trip, code, 1, now), code, 'Heard', now)

/** A bird that's been photographed was seen, whether or not it's been ticked. The same trip comes back if it says so already */
export const markPhotographed = (trip: TripDto, code: string, now = new Date()): TripDto => {
  const sighting = trip.sightings.find((existing) => existing.code === code)

  if (sighting === undefined) {
    return setCount(trip, code, 1, now)
  }

  return sighting.method === 'Seen' ? trip : setMethod(trip, code, 'Seen', now)
}

/** Keeps a bird they can't put a name to, or changes what's known about one that's kept already */
export const saveUnsure = (trip: TripDto, noticed: Noticed, candidates: string[], id: string | null = null, now = new Date()): TripDto => {
  const kept = trip.unsure.find((unsure) => unsure.id === id)
  const { size, place, action, colours } = noticed
  const saved = { id: kept?.id ?? newId(), foundAt: kept?.foundAt ?? trip.endedAt ?? now.toISOString(), size, place, action, colours, candidates }

  return change(trip, { unsure: kept ? trip.unsure.map((unsure) => unsure === kept ? saved : unsure) : [...trip.unsure, saved] }, now)
}

export const forgetUnsure = (trip: TripDto, id: string, now = new Date()): TripDto => change(trip, { unsure: trip.unsure.filter((unsure) => unsure.id !== id) }, now)

/** Puts a name to one. It was found when they saw it, not when they worked it out */
export const settleUnsure = (trip: TripDto, id: string, code: string, now = new Date()): TripDto => {
  const unsure = trip.unsure.find((existing) => existing.id === id)
  const isNew = countOf(trip, code) === 0
  const settled = forgetUnsure(addToCount(trip, code, 1, now), id, now)

  return unsure === undefined || !isNew
    ? settled
    : { ...settled, sightings: settled.sightings.map((sighting) => sighting.code === code ? { ...sighting, foundAt: unsure.foundAt } : sighting) }
}

export const setNotes = (trip: TripDto, notes: string, now = new Date()): TripDto => change(trip, { notes }, now)

/** Ends it now, unless it was left running since the day before: then it ended with the last bird */
export const finishTrip = (trip: TripDto, now = new Date()): TripDto => {
  const isForgotten = now.getTime() - Date.parse(trip.startedAt) > FORGOTTEN_AFTER
  const lastFound = [...trip.sightings, ...trip.unsure].map((found) => found.foundAt).sort().at(-1) ?? trip.startedAt
  // The clock could have gone back since it started, and a trip can't end first
  const endedAt = isForgotten ? lastFound : new Date(Math.max(now.getTime(), Date.parse(trip.startedAt))).toISOString()

  return change(trip, { endedAt }, now)
}

export const carryOnTrip = (trip: TripDto, now = new Date()): TripDto => change(trip, { endedAt: null }, now)

/** Finished a moment ago, so they may still be there */
export const canCarryOn = (trip: TripDto, now = new Date()): boolean => trip.endedAt !== null && now.getTime() - Date.parse(trip.endedAt) < CARRY_ON_WITHIN
