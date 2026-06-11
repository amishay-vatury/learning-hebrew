import type { AlephBetLetter } from '../data/alphabet';
import styles from './LetterCard.module.css';

interface Props {
  letter: AlephBetLetter;
  onSpeak: () => void;
  isPlaying: boolean;
}

export function LetterCard({ letter, onSpeak, isPlaying }: Props) {
  return (
    <div className={styles.card} style={{ '--accent': letter.accentColor } as React.CSSProperties}>
      <div className={styles.letterWrap}>
        <span className={`${styles.letter} hebrew`}>{letter.letter}</span>
        {letter.finalForm && (
          <span className={styles.finalForm} title="Final form">
            ← {letter.finalForm}
          </span>
        )}
      </div>

      <div className={styles.names}>
        <span className={`${styles.nameHebrew} hebrew`}>{letter.nameHebrew}</span>
        <span className={styles.nameTranslit}>{letter.nameTranslit}</span>
      </div>

      <div className={styles.divider} />

      <button
        className={styles.exampleBtn}
        onClick={onSpeak}
        aria-label={`Hear ${letter.nameTranslit}: ${letter.exampleWordEnglish}`}
      >
        <span className={styles.emoji}>{letter.exampleEmoji}</span>
        <div className={styles.exampleText}>
          <span className={`${styles.exampleHebrew} hebrew`}>{letter.exampleWordHebrew}</span>
          <span className={styles.exampleEnglish}>{letter.exampleWordEnglish}</span>
        </div>
        <span className={`${styles.speakerIcon} ${isPlaying ? styles.playing : ''}`}>
          🔊
        </span>
      </button>

      <p className={styles.soundDesc}>{letter.soundDescription}</p>
    </div>
  );
}
