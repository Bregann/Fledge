/** "a", "a and b" or "a, b and c" */
export const listInWords = (words: string[], joiner: 'and' | 'or'): string => words.length < 2
  ? words.join('')
  : `${words.slice(0, -1).join(', ')} ${joiner} ${words[words.length - 1]}`

// The only names that keep a capital in the middle of a sentence
const PROPER = /^(Arctic|Balearic|Bewick's|Canada|Cetti's|Egyptian|Iceland|Manx|Mediterranean|Sandwich|Slavonian) /

/** For putting a bird's name, or anything else, part way through a sentence */
export const lowerFirst = (text: string): string => PROPER.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1)
