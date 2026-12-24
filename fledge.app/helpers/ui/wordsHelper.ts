/** "1,240". Not with toLocaleString: Android's JavaScript engine can lack the locale */
export const formatNumber = (value: number): string => String(value).replace(/\B(?=(\d{3})+$)/g, ',')

/** "1 trip" or "12 trips" */
export const countWords = (count: number, one: string, many = `${one}s`): string => `${formatNumber(count)} ${count === 1 ? one : many}`

/** "a", "a and b" or "a, b and c" */
export const listInWords = (words: string[], joiner: 'and' | 'or'): string => words.length < 2
  ? words.join('')
  : `${words.slice(0, -1).join(', ')} ${joiner} ${words[words.length - 1]}`

// The only names that keep a capital in the middle of a sentence
const PROPER = /^(Arctic|Balearic|Bewick's|Canada|Cetti's|Egyptian|Iceland|Manx|Mediterranean|Sandwich|Slavonian) /

/** For putting a bird's name, or anything else, part way through a sentence */
export const lowerFirst = (text: string): string => PROPER.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1)
