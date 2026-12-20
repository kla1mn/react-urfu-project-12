import filter from 'leo-profanity'

filter.add(filter.getDictionary('ru'))

export function cleanText(text) {
  // Check individual words too, since the library treats some punctuation as part of a word.
  return filter.clean(text).replace(/[\p{L}\p{M}\p{N}]+/gu, (word) => filter.clean(word))
}
