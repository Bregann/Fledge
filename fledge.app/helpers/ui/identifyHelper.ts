import { listInWords, lowerFirst } from '@/helpers/ui/wordsHelper'
import { Noticed } from '@/interfaces/Noticed'
import { BirdDto } from '@/interfaces/api/birds/BirdDto'
import { BirdAction, BirdColour, BirdPlace, BirdSize } from '@/interfaces/api/birds/BirdTraits'
import { UnsureSightingDto } from '@/interfaces/api/trips/UnsureSightingDto'

export interface Choice<T> {
  value: T
  label: string
}

export interface Choices {
  sizes: Choice<BirdSize>[]
  places: Choice<BirdPlace>[]
  actions: Choice<BirdAction>[]
  colours: Choice<BirdColour>[]
}

const allChoices: Choices = {
  places: [
    { value: 'Water', label: 'On the water' },
    { value: 'WatersEdge', label: "Water's edge" },
    { value: 'Reeds', label: 'Reeds' },
    { value: 'Trees', label: 'Trees or bushes' },
    { value: 'Ground', label: 'Ground' },
    { value: 'Cliffs', label: 'Cliffs' },
    { value: 'Sky', label: 'Sky' },
  ],
  sizes: [
    { value: 'Robin', label: 'Robin' },
    { value: 'Blackbird', label: 'Blackbird' },
    { value: 'Pigeon', label: 'Pigeon' },
    { value: 'Goose', label: 'Goose' },
  ],
  colours: [
    { value: 'Black', label: 'Black' },
    { value: 'White', label: 'White' },
    { value: 'Brown', label: 'Brown' },
    { value: 'Grey', label: 'Grey' },
    { value: 'Orange', label: 'Red or orange' },
    { value: 'Yellow', label: 'Yellow' },
    { value: 'Green', label: 'Green' },
    { value: 'Blue', label: 'Blue' },
  ],
  actions: [
    { value: 'Swimming', label: 'Swimming' },
    { value: 'Diving', label: 'Diving' },
    { value: 'Wading', label: 'Wading' },
    { value: 'Walking', label: 'Walking or hopping' },
    { value: 'Climbing', label: 'Climbing about' },
    { value: 'Perched', label: 'Perched' },
    { value: 'Hovering', label: 'Hovering' },
    { value: 'Gliding', label: 'Gliding or circling' },
    { value: 'Flocking', label: 'In a flock' },
    { value: 'CatchingInsects', label: 'Catching flies' },
    { value: 'Hiding', label: 'Staying hidden' },
  ],
}

const sizeWords: Record<BirdSize, string> = { Robin: 'robin-sized', Blackbird: 'blackbird-sized', Pigeon: 'pigeon-sized', Goose: 'goose-sized' }

const placeWords: Record<BirdPlace, string> = {
  Water: 'on the water', WatersEdge: "at the water's edge", Reeds: 'in the reeds', Trees: 'in trees or bushes', Ground: 'on the ground', Cliffs: 'on cliffs', Sky: 'in the sky',
}

const actionWords: Record<BirdAction, string> = {
  Swimming: 'swimming', Diving: 'diving', Wading: 'wading', Walking: 'walking about', Climbing: 'climbing about', Perched: 'perched', Hovering: 'hovering',
  Gliding: 'gliding', Flocking: 'in a flock', CatchingInsects: 'catching flies', Hiding: 'staying hidden',
}

export const nothingNoticed: Noticed = { size: null, place: null, action: null, colours: [] }

export const isAnythingNoticed = ({ size, place, action, colours }: Noticed): boolean => size !== null || place !== null || action !== null || colours.length > 0

/** The answers worth offering: ones that at least one of the birds would fit */
export const listChoices = (birds: BirdDto[]): Choices => ({
  places: allChoices.places.filter(({ value }) => birds.some((bird) => bird.places.includes(value))),
  sizes: allChoices.sizes,
  colours: allChoices.colours,
  actions: allChoices.actions.filter(({ value }) => birds.some((bird) => bird.actions.includes(value))),
})

/** Whether a bird fits everything that was noticed, including every colour */
export const fits = (bird: BirdDto, { size, place, action, colours }: Noticed): boolean =>
  (size === null || bird.sizes.includes(size))
  && (place === null || bird.places.includes(place))
  && (action === null || bird.actions.includes(action))
  && colours.every((colour) => bird.colours.includes(colour))

/** e.g. "Brown and white, robin-sized, in the reeds" */
export const describeNoticed = ({ size, place, action, colours }: Noticed): string => {
  const parts = [
    colours.length > 0 && listInWords(colours.map((colour) => colour.toLowerCase()), 'and'),
    size && sizeWords[size],
    place && placeWords[place],
    action && actionWords[action],
  ].filter((part) => typeof part === 'string')

  const words = parts.length > 0 ? parts.join(', ') : 'something you noticed'
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** e.g. "Goldeneye or tufted duck" */
export const describeUnsure = (unsure: UnsureSightingDto, birdName: (_code: string) => string): string => unsure.candidates.length > 0
  ? listInWords(unsure.candidates.map((code, index) => index === 0 ? birdName(code) : lowerFirst(birdName(code))), 'or')
  : describeNoticed(unsure)
