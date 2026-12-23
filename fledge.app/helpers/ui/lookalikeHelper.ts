import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'

const swap = ({ first, second, checks, note }: LookalikesDto): LookalikesDto => ({
  first: second, second: first, note, checks: checks.map((check) => ({ what: check.what, first: check.second, second: check.first })),
})

/** The birds easily mixed up with one, each pair with that bird first */
export const findLookalikes = (lookalikes: LookalikesDto[], code: string): LookalikesDto[] => lookalikes
  .filter((pair) => pair.first === code || pair.second === code)
  .map((pair) => pair.first === code ? pair : swap(pair))

export const findPair = (lookalikes: LookalikesDto[], first: string, second: string): LookalikesDto | undefined => findLookalikes(lookalikes, first)
  .find((pair) => pair.second === second)

/** The pairs with both birds in a list, those highest up it first */
export const findPairsAmong = (lookalikes: LookalikesDto[], codes: string[]): LookalikesDto[] => {
  const places = new Map(codes.map((code, index) => [code, index]))
  const worst = (pair: LookalikesDto) => Math.max(places.get(pair.first)!, places.get(pair.second)!)

  return lookalikes
    .filter((pair) => places.has(pair.first) && places.has(pair.second))
    .sort((a, b) => worst(a) - worst(b))
}
