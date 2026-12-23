import { closeTrip, deleteTrip, findOpenTrip, markDeleted, markRefused, markSaved, mergeTrips, noDeviceTrips, openTrip, putTrip, tripsToSend } from '@/helpers/trips/deviceTrips'
import { finishTrip, newTrip, setCount } from '@/helpers/trips/tripChanges'
import { describe, expect, it } from 'vitest'

const older = newTrip(1, new Date('2026-12-01T10:00:00Z'))
const newer = newTrip(2, new Date('2026-12-20T10:00:00Z'))
const started = openTrip(putTrip(noDeviceTrips, newer), newer)

describe('the open trip', () => {
  it('is kept once it has been sent, so it can be added to', () => {
    const sent = markSaved(started, newer, newer.changedAt)
    expect(findOpenTrip(sent)).toEqual(newer)
    expect(tripsToSend(sent)).toEqual([])
    expect(tripsToSend(putTrip(sent, setCount(newer, 'coot', 1)))).toHaveLength(1)
  })

  it('leaves the device when it is closed and sent, in either order', () => {
    expect(closeTrip(markSaved(started, newer, newer.changedAt)).trips).toEqual([])
    expect(markSaved(closeTrip(started), newer, newer.changedAt).trips).toEqual([])
  })

  it('stays until it is sent', () => {
    const closed = closeTrip(started)
    expect(findOpenTrip(closed)).toBeNull()
    expect(tripsToSend(closed)).toEqual([newer])
  })

  it('has nothing to send when an old trip is only opened', () => {
    const opened = openTrip(noDeviceTrips, older)
    expect(findOpenTrip(opened)).toEqual(older)
    expect(tripsToSend(opened)).toEqual([])
    expect(closeTrip(opened)).toEqual(noDeviceTrips)
  })
})

describe('sending', () => {
  it('still has a change made while the last one was on its way', () => {
    const changed = setCount(newer, 'coot', 1)
    const device = markSaved(putTrip(started, changed), newer, newer.changedAt)
    expect(tripsToSend(device)).toEqual([changed])
  })

  it('leaves a refused trip alone until it is changed', () => {
    const refused = markRefused(started, newer.id, newer.changedAt, 'No')
    expect(refused.trips[0].problem).toBe('No')
    expect(tripsToSend(refused)).toEqual([])
    expect(tripsToSend(putTrip(refused, finishTrip(newer)))).toHaveLength(1)
  })

  it('takes a later version from another device', () => {
    const later = setCount(newer, 'wren', 2)
    expect(findOpenTrip(markSaved(started, later, newer.changedAt))).toEqual(later)
  })
})

describe('deleting', () => {
  it('forgets the trip and remembers to tell the server', () => {
    const deleted = deleteTrip(deleteTrip(started, newer.id), newer.id)
    expect(deleted).toEqual({ openTripId: null, trips: [], deletedIds: [newer.id] })
    expect(markDeleted(deleted, newer.id)).toEqual(noDeviceTrips)
  })
})

describe('mergeTrips', () => {
  it("puts this device's changes over the server's, the latest first", () => {
    const changed = setCount(older, 'coot', 5)
    expect(mergeTrips([older], putTrip(started, changed))).toEqual([newer, changed])
  })

  it('hides trips waiting to be deleted', () => {
    expect(mergeTrips([newer, older], deleteTrip(noDeviceTrips, older.id))).toEqual([newer])
  })
})
