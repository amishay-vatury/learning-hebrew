import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { alphabet } from '../data/alphabet';
import { LetterCard } from '../components/LetterCard';
import { useHebrewSpeech } from '../hooks/useHebrewSpeech';
import styles from './AlephBetPage.module.css';

export function AlephBetPage() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const speech = useHebrewSpeech();
  const speechRef = useRef(speech);
  speechRef.current = speech;

  useEffect(() => {
    speechRef.current.stop();
    const timer = setTimeout(() => {
      speechRef.current.speakHebrew(alphabet[currentIndex].narratedText);
    }, 400);
    return () => {
      clearTimeout(timer);
      speechRef.current.stop();
    };
  }, [currentIndex]);

  const prev = () => {
    speech.stop();
    setCurrentIndex(i => (i - 1 + alphabet.length) % alphabet.length);
  };

  const next = () => {
    speech.stop();
    setCurrentIndex(i => (i + 1) % alphabet.length);
  };

  const letter = alphabet[currentIndex];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>← Home</button>
        <div className={styles.headerText}>
          <span className={`${styles.pageTitleHe} hebrew`}>אָלֶף-בֵּית</span>
          <span className={styles.pageTitleEn}>The Alphabet</span>
        </div>
        <div className={styles.counter}>{currentIndex + 1} / {alphabet.length}</div>
      </header>

      {/* Progress dots */}
      <div className={styles.progressDots} role="tablist" aria-label="Alphabet progress">
        {alphabet.map((l, i) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={i === currentIndex}
            className={`${styles.dot} ${i === currentIndex ? styles.dotActive : ''}`}
            style={i === currentIndex ? { backgroundColor: letter.accentColor } : undefined}
            onClick={() => { speech.stop(); setCurrentIndex(i); }}
            aria-label={l.nameTranslit}
          />
        ))}
      </div>

      <main className={styles.main}>
        <LetterCard
          letter={letter}
          isPlaying={speech.isPlaying}
          onSpeak={() => speech.speakHebrew(letter.narratedText)}
        />
      </main>

      <nav className={styles.nav}>
        <button className={styles.navBtn} onClick={prev} aria-label="Previous letter">
          ◀ Prev
        </button>
        <button
          className={styles.navBtn}
          style={{ '--nav-color': letter.accentColor } as React.CSSProperties}
          onClick={next}
          aria-label="Next letter"
        >
          Next ▶
        </button>
      </nav>
    </div>
  );
}
