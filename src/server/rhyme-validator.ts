const rhymeCache = new Map<string, Set<string>>();

async function fetchRhymesForWord(word: string): Promise<Set<string>> {
  const res = await fetch(
    `https://api.datamuse.com/words?rel_rhy=${encodeURIComponent(word)}&max=200`
  );
  if (!res.ok) throw new Error(`Datamuse API error: ${res.status}`);

  const data: Array<{ word: string }> = await res.json();
  return new Set(data.map((d) => d.word.toLowerCase()));
}

export async function fetchRhymes(word: string): Promise<Set<string>> {
  const key = word.toLowerCase();
  if (rhymeCache.has(key)) return rhymeCache.get(key)!;

  const set = await fetchRhymesForWord(key);
  rhymeCache.set(key, set);
  return set;
}

export async function isValidRhyme(
  guess: string,
  clueWord: string,
  rhymes: Set<string>
): Promise<boolean> {
  const normalized = guess.trim().toLowerCase();
  if (normalized === clueWord.toLowerCase()) return false;
  if (normalized.length === 0) return false;

  // Check forward: clue → guess
  if (rhymes.has(normalized)) return true;

  // Check reverse: guess → clue (Datamuse can be asymmetric)
  try {
    const reverseRhymes = await fetchRhymesForWord(normalized);
    return reverseRhymes.has(clueWord.toLowerCase());
  } catch {
    return false;
  }
}

export function clearCache(word: string): void {
  rhymeCache.delete(word.toLowerCase());
}
