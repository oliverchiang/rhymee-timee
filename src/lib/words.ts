export type Difficulty = 'easy' | 'medium' | 'hard';

// Easy: very common, short words with tons of rhymes
export const EASY_WORDS = [
  'cat', 'day', 'fun', 'rain', 'blue', 'cake', 'star', 'ring',
  'song', 'moon', 'fire', 'tree', 'rock', 'bell', 'boat', 'door',
  'face', 'game', 'hand', 'name', 'road', 'sand', 'wall', 'fall',
  'call', 'play', 'make', 'line', 'ride', 'keep', 'show', 'sleep',
  'walk', 'book', 'cool', 'feel', 'hill', 'nail', 'bay', 'bee',
] as const;

// Medium: common words but slightly trickier rhymes
export const MEDIUM_WORDS = [
  'time', 'light', 'lake', 'night', 'dream', 'bear', 'gold', 'king',
  'crown', 'jump', 'land', 'mail', 'park', 'tall', 'wing', 'date',
  'deep', 'gate', 'heat', 'hide', 'hole', 'late', 'nose', 'pace',
  'rule', 'sale', 'seed', 'snap', 'spin', 'stay', 'train', 'wish',
  'bark', 'bend', 'card', 'chain', 'dare', 'dear', 'dust', 'fear',
  'fold', 'grade', 'grow', 'hair', 'kind', 'mark', 'mile', 'clay',
] as const;

// Hard: less common words or words with fewer obvious rhymes
export const HARD_WORDS = [
  'corn', 'fake', 'fish', 'pill', 'bump', 'chill', 'clean', 'crane',
  'dawn', 'drink', 'drive', 'earn', 'hunt', 'joke', 'lean', 'link',
  'loud', 'mean', 'mine', 'neat', 'paid', 'peak', 'bright', 'plate',
  'sheep', 'fly', 'round', 'bring', 'string', 'trail', 'think', 'green',
  'spoon', 'glass', 'flame', 'nerve', 'plunge', 'swear', 'launch', 'frost',
  'pulse', 'marsh', 'glimpse', 'lodge', 'bronze', 'silk', 'plank', 'forge',
] as const;

export function getWordsForDifficulty(difficulty: Difficulty): readonly string[] {
  switch (difficulty) {
    case 'easy': return EASY_WORDS;
    case 'medium': return MEDIUM_WORDS;
    case 'hard': return HARD_WORDS;
  }
}
