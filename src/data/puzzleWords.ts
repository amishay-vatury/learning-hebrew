import { vocabulary } from './vocabulary';
import type { VocabWord } from './vocabulary';

// Short Hebrew words (2-4 consonants after stripping nikud) for the puzzle game.
// Nikud (U+0591–U+05C7) is stripped at runtime so tiles show bare consonants.
const PUZZLE_WORD_IDS = [
  'fish',     // דג  (2)
  'hand',     // יד  (2)
  'nose',     // אף  (2)
  'mouth',    // פה  (2)
  'horse',    // סוס (3)
  'dog',      // כלב (3)
  'lion',     // ארי (3)
  'boy',      // ילד (3)
  'head',     // ראש (3)
  'monkey',   // קוף (3)
  'elephant', // פיל (3)
  'mom',      // אמא (3)
  'dad',      // אבא (3)
  'eye',      // עין (3)
  'apple',    // תפוח (4)
];

export const puzzleWords: VocabWord[] = vocabulary.filter(w => PUZZLE_WORD_IDS.includes(w.id));

export function stripNikud(text: string): string {
  return text.replace(/[֑-ׇ]/g, '');
}

export function getLetterTiles(word: VocabWord): string[] {
  return [...stripNikud(word.hebrew)];
}
