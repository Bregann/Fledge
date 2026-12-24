/**
 * Centralised query keys for @tanstack/react-query.
 * Every useQuery / useMutation in the app should reference these keys rather than raw string literals.
 */
export enum QueryKeys {
  Reserves = 'reserves',
  Reserve = 'reserve',
  ReserveAreas = 'reserveAreas',
  ReserveBirds = 'reserveBirds',
  Birds = 'birds',
  BirdDatasets = 'birdDatasets',
  SoundModel = 'soundModel',
  Trips = 'trips',
}
