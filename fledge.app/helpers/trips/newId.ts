/**
 * A random UUID. Not crypto.randomUUID, which Android's engine doesn't have and browsers only give to https pages. It isn't a
 * secret: the server checks whose trip it is
 */
export const newId = (): string => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (place) => {
  const digit = Math.floor(Math.random() * 16)
  return (place === 'x' ? digit : (digit % 4) + 8).toString(16)
})
