/**
 * Very simple kid-friendly word filter (client-side, session only).
 * Matches WHOLE words, so innocent words like "class", "assess" or
 * "peacock" pass while the blocked words are rejected.
 *
 * This is a friendly first line of defense for a kids' site — not
 * real moderation. Add to the list as needed.
 */
const BLOCKED = new Set([
  // insults / unkind words
  'stupid', 'dumb', 'ugly', 'hate', 'hates', 'loser', 'idiot',
  'kill', 'killed', 'die', 'dead',
  // mild swear words
  'poop', 'poopy', 'butt', 'butts', 'damn', 'crap', 'fart',
  // adult words
  'sex', 'sexy', 'porn', 'nude', 'naked', 'boob', 'boobs',
  'penis', 'vagina', 'breast', 'fuck', 'shit', 'bitch',
  // substances
  'drug', 'drugs', 'beer', 'wine', 'vodka', 'whisky', 'cigarette', 'cigarettes',
])

/** Undo common leet-speak tricks: b00b -> boob, etc. */
function normalize(word: string): string {
  return word
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
}

/** Returns true when the text contains no blocked words. */
export function isClean(text: string): boolean {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  return !words.some((w) => BLOCKED.has(normalize(w)))
}
