import { NamedBird } from '@/interfaces/NamedBird'

// So "cettis warbler" finds "Cetti's warbler" and "black headed" finds "Black-headed gull"
const simplify = (text: string) => text.toLowerCase().replace(/[-/]/g, ' ').replace(/[^a-z0-9 ]/g, '').trim()

/** Birds whose name has every word of the search. Those with a word starting that way come first: "tit" is a tit before a "stilt" */
export const searchBirds = (birds: NamedBird[], search: string): NamedBird[] => {
  const words = simplify(search).split(/\s+/)

  if (words[0] === '') {
    return []
  }

  const matches = birds.map((bird) => ({ bird, name: simplify(bird.name) })).filter(({ name }) => words.every((word) => name.includes(word)))
  const startsWord = ({ name }: { name: string }) => words.every((word) => name.split(' ').some((part) => part.startsWith(word)))

  return [...matches.filter(startsWord), ...matches.filter((match) => !startsWord(match))].map(({ bird }) => bird)
}
