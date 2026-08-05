import { useReducer, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { puzzleWords, getLetterTiles } from '../data/puzzleWords';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { useHebrewSpeech } from '../hooks/useHebrewSpeech';
import { useSoundEffects } from '../hooks/useSoundEffects';
import styles from './PuzzlePage.module.css';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Tile {
  id: string;
  letter: string;
  placed: boolean;
}

type PuzzleStatus = 'listening' | 'solving' | 'correct' | 'wrong';

interface PuzzleState {
  wordIndex: number;
  tiles: Tile[];
  placed: string[];
  status: PuzzleStatus;
  score: number;
  attempts: number;
}

type PuzzleAction =
  | { type: 'LOAD_WORD'; wordIndex: number; tiles: Tile[] }
  | { type: 'START_SOLVING' }
  | { type: 'PLACE_TILE'; tileId: string; letter: string }
  | { type: 'REMOVE_LAST' }
  | { type: 'CORRECT' }
  | { type: 'WRONG' }
  | { type: 'RETRY' }
  | { type: 'NEXT_WORD'; wordIndex: number; tiles: Tile[] };

// ── Helpers ───────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeTiles(letters: string[]): Tile[] {
  return shuffle(
    letters.map((letter, i) => ({ id: `t-${i}-${letter}`, letter, placed: false }))
  );
}

function getCorrectLetters(wordIndex: number): string[] {
  return getLetterTiles(puzzleWords[wordIndex]);
}

// ── Reducer ───────────────────────────────────────────────────────────────────

function initState(): PuzzleState {
  const wordIndex = 0;
  const letters = getCorrectLetters(wordIndex);
  return {
    wordIndex,
    tiles: makeTiles(letters),
    placed: [],
    status: 'listening',
    score: parseInt(sessionStorage.getItem('hebrewPuzzleScore') ?? '0', 10),
    attempts: 0,
  };
}

function reducer(state: PuzzleState, action: PuzzleAction): PuzzleState {
  switch (action.type) {
    case 'LOAD_WORD':
      return { ...state, wordIndex: action.wordIndex, tiles: action.tiles, placed: [], status: 'listening', attempts: 0 };
    case 'START_SOLVING':
      return { ...state, status: 'solving' };
    case 'PLACE_TILE': {
      if (state.status !== 'solving') return state;
      return {
        ...state,
        tiles: state.tiles.map(t => t.id === action.tileId ? { ...t, placed: true } : t),
        placed: [...state.placed, action.letter],
      };
    }
    case 'REMOVE_LAST': {
      if (state.status !== 'solving' || state.placed.length === 0) return state;
      const lastLetter = state.placed[state.placed.length - 1];
      const tileToRemove = [...state.tiles].reverse().find(t => t.placed && t.letter === lastLetter);
      return {
        ...state,
        tiles: state.tiles.map(t => t.id === tileToRemove?.id ? { ...t, placed: false } : t),
        placed: state.placed.slice(0, -1),
      };
    }
    case 'CORRECT':
      return { ...state, status: 'correct', score: state.score + 10 };
    case 'WRONG':
      return { ...state, status: 'wrong', attempts: state.attempts + 1 };
    case 'RETRY':
      return {
        ...state,
        status: 'solving',
        tiles: state.tiles.map(t => ({ ...t, placed: false })),
        placed: [],
      };
    case 'NEXT_WORD':
      return { ...state, wordIndex: action.wordIndex, tiles: action.tiles, placed: [], status: 'listening', attempts: 0 };
    default:
      return state;
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function PuzzlePage() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, undefined, initState);
  const speech = useHebrewSpeech();
  const sounds = useSoundEffects();
  const speechRef = useRef(speech);
  speechRef.current = speech;
  const soundsRef = useRef(sounds);
  soundsRef.current = sounds;

  const word = puzzleWords[state.wordIndex];
  const correctLetters = getCorrectLetters(state.wordIndex);
  const hintLetter = state.attempts >= 2 ? correctLetters[0] : null;

  // Persist score
  useEffect(() => {
    sessionStorage.setItem('hebrewPuzzleScore', String(state.score));
  }, [state.score]);

  // Speak word when entering listening state
  useEffect(() => {
    if (state.status !== 'listening') return;
    speechRef.current.stop();
    const t = setTimeout(() => {
      speechRef.current.speakHebrew(word.hebrew, () => {
        dispatch({ type: 'START_SOLVING' });
      });
    }, 300);
    return () => clearTimeout(t);
  }, [state.wordIndex, state.status, word.hebrew]);

  // Auto-check when all letters placed
  useEffect(() => {
    if (state.status !== 'solving') return;
    if (state.placed.length !== correctLetters.length || correctLetters.length === 0) return;
    const isCorrect = state.placed.every((l, i) => l === correctLetters[i]);
    if (isCorrect) {
      dispatch({ type: 'CORRECT' });
      soundsRef.current.playCorrect();
    } else {
      dispatch({ type: 'WRONG' });
      soundsRef.current.playWrong();
    }
  }, [state.placed, state.status, correctLetters]);

  // Auto-advance on correct after 2.2s
  useEffect(() => {
    if (state.status !== 'correct') return;
    const t = setTimeout(() => {
      const nextIdx = (state.wordIndex + 1) % puzzleWords.length;
      const nextLetters = getCorrectLetters(nextIdx);
      dispatch({ type: 'NEXT_WORD', wordIndex: nextIdx, tiles: makeTiles(nextLetters) });
    }, 2200);
    return () => clearTimeout(t);
  }, [state.status, state.wordIndex]);

  // Auto-retry on wrong after 1.5s
  useEffect(() => {
    if (state.status !== 'wrong') return;
    const t = setTimeout(() => dispatch({ type: 'RETRY' }), 1500);
    return () => clearTimeout(t);
  }, [state.status]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { speechRef.current.stop(); };
  }, []);

  const handleTileTap = useCallback((tile: Tile) => {
    if (tile.placed || state.status !== 'solving') return;
    dispatch({ type: 'PLACE_TILE', tileId: tile.id, letter: tile.letter });
  }, [state.status]);

  const handleRepeat = () => {
    dispatch({ type: 'LOAD_WORD', wordIndex: state.wordIndex, tiles: makeTiles(correctLetters) });
  };

  return (
    <div className={styles.page}>
      <CelebrationOverlay visible={state.status === 'correct'} />

      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>🏠 Start</button>
        <div className={styles.score}>
          <span className={styles.scoreStar}>⭐</span>
          <span className={styles.scoreNum}>{state.score}</span>
        </div>
        <div className={styles.wordCounter}>{state.wordIndex + 1}/{puzzleWords.length}</div>
      </header>

      {/* Word prompt */}
      <div className={styles.prompt}>
        <div className={styles.promptEmoji}>{word.emoji}</div>
        <div className={styles.promptInfo}>
          <span className={styles.promptEn}>{word.german}</span>
          <span className={styles.promptTranslit}>{word.transliteration}</span>
        </div>
        <button
          className={`${styles.replayBtn} ${speech.isPlaying ? styles.playing : ''}`}
          onClick={() => speech.speakHebrew(word.hebrew)}
          aria-label="Wort noch einmal hören"
        >
          🔊
        </button>
      </div>

      {/* Status label */}
      <div className={styles.statusLabel}>
        {state.status === 'listening' && <span className={styles.labelListening}>🎧 Hör zu...</span>}
        {state.status === 'solving' && <span className={styles.labelSolving}>Buchstabiere das hebräische Wort! ←</span>}
        {state.status === 'wrong' && <span className={styles.labelWrong}>❌ Versuch's noch mal!</span>}
      </div>

      {/* Answer slots (RTL: first letter on right) */}
      <div
        className={`${styles.answerRow} rtl-container ${state.status === 'wrong' ? styles.shake : ''}`}
        aria-label="Antwortfelder"
      >
        {correctLetters.map((correctLetter, i) => {
          // .answerRow already has direction: rtl, which places the first
          // DOM child (i = 0) on the right — so slot i maps straight to
          // the i-th tapped letter, no index reversal needed.
          const placedLetter = state.placed[i];
          const isCorrectSlot = state.status === 'correct';
          const isHint = hintLetter !== null && i === 0 && !placedLetter;
          return (
            <div
              key={i}
              className={`${styles.slot} ${placedLetter ? styles.slotFilled : styles.slotEmpty} ${isCorrectSlot ? styles.slotCorrect : ''}`}
            >
              {placedLetter
                ? <span className={`${styles.slotLetter} hebrew`}>{placedLetter}</span>
                : isHint
                  ? <span className={`${styles.hintLetter} hebrew`}>{correctLetter}</span>
                  : null}
            </div>
          );
        })}
      </div>

      {/* Scrambled tiles */}
      <div className={styles.tiles} aria-label="Buchstabenkacheln">
        {state.tiles.map(tile => (
          <button
            key={tile.id}
            className={`${styles.tile} ${tile.placed ? styles.tilePlaced : ''}`}
            onClick={() => handleTileTap(tile)}
            disabled={tile.placed || state.status !== 'solving'}
            aria-label={`Buchstabe ${tile.letter}`}
          >
            <span className="hebrew">{tile.letter}</span>
          </button>
        ))}
      </div>

      {/* Control buttons */}
      <div className={styles.controls}>
        <button
          className={styles.eraseBtn}
          onClick={() => dispatch({ type: 'REMOVE_LAST' })}
          disabled={state.status !== 'solving' || state.placed.length === 0}
        >
          ⌫ Löschen
        </button>
        <button className={styles.repeatBtn} onClick={handleRepeat}>
          🔄 Wort wiederholen
        </button>
      </div>
    </div>
  );
}
