import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  vocabulary,
  vocabularyByCategory,
  categoryLabels,
} from '../data/vocabulary';
import type { VocabCategory, VocabWord } from '../data/vocabulary';
import { SyllableHighlighter } from '../components/SyllableHighlighter';
import { useHebrewSpeech } from '../hooks/useHebrewSpeech';
import { useSwipe } from '../hooks/useSwipe';
import styles from './VocabPage.module.css';

const CATEGORIES: VocabCategory[] = ['animals', 'colors', 'numbers', 'family', 'body', 'food'];

export function VocabPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<VocabCategory>('animals');
  const [wordIndex, setWordIndex] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'en' | 'he'>('idle');
  const [sylIdx, setSylIdx] = useState(-1);
  const speech = useHebrewSpeech();
  const speechRef = useRef(speech);
  speechRef.current = speech;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const words = vocabularyByCategory[activeCategory];
  const word: VocabWord = words[wordIndex] ?? vocabulary[0];

  useEffect(() => {
    setWordIndex(0);
    setPhase('idle');
    setSylIdx(-1);
    speechRef.current.stop();
  }, [activeCategory]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      speechRef.current.stop();
    };
  }, []);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startSylTimer = (count: number, ms: number) => {
    clearTimer();
    if (count <= 1) return;
    let i = 1;
    timerRef.current = setInterval(() => {
      if (i < count) {
        setSylIdx(i++);
      } else {
        clearTimer();
      }
    }, ms);
  };

  const handleSpeak = () => {
    speech.stop();
    clearTimer();
    setPhase('en');
    setSylIdx(0);
    startSylTimer(word.englishSyllables.length, 350);

    speech.speakEnglish(word.english, () => {
      clearTimer();
      setSylIdx(-1);
      setPhase('he');
      setSylIdx(0);
      startSylTimer(word.hebrewSyllables.length, 480);

      speechRef.current.speakHebrew(word.hebrew, () => {
        clearTimer();
        setPhase('idle');
        setSylIdx(-1);
      });
    });
  };

  const goToWord = (idx: number) => {
    speech.stop();
    clearTimer();
    setPhase('idle');
    setSylIdx(-1);
    setWordIndex(idx);
  };

  const goPrev = () => goToWord((wordIndex - 1 + words.length) % words.length);
  const goNext = () => goToWord((wordIndex + 1) % words.length);
  const swipe = useSwipe(goNext, goPrev);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>🏠 Home</button>
        <div className={styles.headerText}>
          <span className={`${styles.pageTitleHe} hebrew`}>מִלִּים</span>
          <span className={styles.pageTitleEn}>Hebrew Words</span>
        </div>
        <div className={styles.counter}>{wordIndex + 1}/{words.length}</div>
      </header>

      {/* Category tabs */}
      <div className={styles.tabs} role="tablist">
        {CATEGORIES.map(cat => {
          const { en, emoji } = categoryLabels[cat];
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={cat === activeCategory}
              className={`${styles.tab} ${cat === activeCategory ? styles.tabActive : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              <span>{emoji}</span>
              <span>{en}</span>
            </button>
          );
        })}
      </div>

      {/* Word card — swipe left/right to move between words */}
      <main
        className={styles.main}
        onPointerDown={swipe.onPointerDown}
        onPointerUp={swipe.onPointerUp}
      >
        <div className={styles.card} key={word.id}>
          <div className={styles.emoji}>{word.emoji}</div>

          <div className={styles.wordPair}>
            {/* English side */}
            <div className={styles.englishSide}>
              <div className={styles.langLabel}>English</div>
              <div className={styles.wordText}>
                <SyllableHighlighter
                  syllables={word.englishSyllables}
                  currentIndex={sylIdx}
                  isActive={phase === 'en'}
                  isRTL={false}
                  className={styles.wordMain}
                />
              </div>
            </div>

            {/* Speaker button in the middle */}
            <button
              className={`${styles.speakerBtn} ${speech.isPlaying ? styles.playing : ''}`}
              onClick={handleSpeak}
              aria-label="Hear pronunciation"
            >
              🔊
            </button>

            {/* Hebrew side */}
            <div className={`${styles.hebrewSide} rtl-container`}>
              <div className={styles.langLabel}>עִבְרִית</div>
              <div className={`${styles.wordText} hebrew`}>
                <SyllableHighlighter
                  syllables={word.hebrewSyllables}
                  currentIndex={sylIdx}
                  isActive={phase === 'he'}
                  isRTL
                  className={styles.wordMain}
                />
              </div>
              <div className={styles.translit}>{word.transliteration}</div>
            </div>
          </div>
        </div>
      </main>

      {/* Pagination dots — tap to jump directly to a word */}
      <nav className={styles.nav}>
        <div className={styles.navDots}>
          {words.map((_, i) => (
            <button
              key={i}
              className={`${styles.navDot} ${i === wordIndex ? styles.navDotActive : ''}`}
              onClick={() => goToWord(i)}
              aria-label={`Word ${i + 1}`}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
