import { addDeviceTrips, closeTrip, countWaiting, deletePhoto, deleteTrip, findOpenTrip, findProblem, isAnythingToSend, markDeleted, markPhotoDeleted, markPhotoRefused, markPhotoSaved, markRefused, markSaved, mergePhotos, mergeTrips, noDeviceTrips, openTrip, photosToSend, putPhoto, putTrip, tripsToSend } from '@/helpers/trips/deviceTrips'
import { finishTrip, newTrip, setCount } from '@/helpers/trips/tripChanges'
import { DevicePhoto } from '@/interfaces/DeviceTrips'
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
    expect(deleted).toEqual({ ...noDeviceTrips, deletedIds: [newer.id] })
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

describe('photos', () => {
  const trip = setCount(newer, 'coot', 1)
  const photo: DevicePhoto = { id: 'p1', tripId: trip.id, code: 'coot', addedAt: '2026-12-20T11:00:00Z', problem: null }
  const waiting = putPhoto(putTrip(started, trip), photo)
  const onServer = { id: 'p2', tripId: trip.id, code: 'coot', key: 'secret', addedAt: '2026-12-20T12:00:00Z' }
  const addresses = (key: string) => ({ small: `https://api/${key}/small`, large: `https://api/${key}/large` })
  const noUris = new Map<string, string>()

  it('wait for their trip to be sent', () => {
    expect(photosToSend(waiting)).toEqual([])
    const sent = markSaved(waiting, trip, trip.changedAt)
    expect(photosToSend(sent)).toEqual([photo])
    expect(photosToSend(closeTrip(sent))).toEqual([photo])
    expect(countWaiting(waiting)).toBe(2)
    expect(isAnythingToSend(sent)).toBe(true)
    expect(isAnythingToSend(markPhotoSaved(sent, 'p1'))).toBe(false)
  })

  it('go with their trip, or their bird', () => {
    expect(deleteTrip(waiting, trip.id).photos).toEqual([])
    expect(putTrip(waiting, setCount(trip, 'coot', 0)).photos).toEqual([])
    expect(putTrip(waiting, setCount(trip, 'coot', 4)).photos).toEqual([photo])
  })

  it('are left alone once refused, until their trip changes', () => {
    const refused = markPhotoRefused(markSaved(waiting, trip, trip.changedAt), 'p1', 'No')
    expect(findProblem(refused)).toBe('No')
    expect(photosToSend(refused)).toEqual([])
    const changed = setCount(trip, 'coot', 2)
    expect(photosToSend(markSaved(putTrip(refused, changed), changed, changed.changedAt))).toEqual([photo])
  })

  it('are shown from the server and the device together, the latest first', () => {
    const uris = new Map([['p1', 'file:///p1.jpg']])
    expect(mergePhotos([onServer], waiting, [trip], addresses, uris).map(({ id, source }) => [id, source?.small])).toEqual([
      ['p2', 'https://api/secret/small'],
      ['p1', 'file:///p1.jpg'],
    ])
    expect(mergePhotos([], waiting, [trip], addresses, noUris)[0].source).toBeNull()
  })

  it('are hidden once deleted, or once their bird is off the trip', () => {
    const deleted = deletePhoto(deletePhoto(waiting, 'p2'), 'p1')
    expect(mergePhotos([onServer], deleted, [trip], addresses, noUris)).toEqual([])
    expect(mergePhotos([onServer], noDeviceTrips, [newer], addresses, noUris)).toEqual([])
    expect(markPhotoDeleted(markPhotoDeleted(deleted, 'p1'), 'p2').deletedPhotoIds).toEqual([])
  })
})

describe('putting two copies together', () => {
  const photo = (id: string, tripId: string): DevicePhoto => ({ id, tripId, code: 'coot', addedAt: '2026-12-20T11:00:00Z', problem: null })

  it('keeps what is in either, with the newer version of what is in both', () => {
    const changed = setCount(older, 'coot', 2)
    const saved = putPhoto(putTrip(putTrip(noDeviceTrips, older), newer), photo('p1', newer.id))
    const together = addDeviceTrips(saved, putTrip(noDeviceTrips, changed))
    expect(tripsToSend(together)).toEqual([newer, changed])
    expect(together.photos).toEqual([photo('p1', newer.id)])
  })

  it('leaves out what was deleted since', () => {
    const saved = putPhoto(putPhoto(started, photo('p1', newer.id)), photo('p2', older.id))
    const together = addDeviceTrips(saved, deletePhoto(deleteTrip(noDeviceTrips, newer.id), 'p2'))
    expect(together).toMatchObject({ trips: [], photos: [], deletedIds: [newer.id], deletedPhotoIds: ['p2'] })
    expect(findOpenTrip(together)).toBeNull()
  })
})
