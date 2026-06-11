import styles from './SyllableHighlighter.module.css';

interface Props {
  syllables: string[];
  currentIndex: number;
  isActive: boolean;
  isRTL?: boolean;
  className?: string;
}

export function SyllableHighlighter({ syllables, currentIndex, isActive, isRTL, className }: Props) {
  if (!isActive || syllables.length === 0) {
    return (
      <span className={`${isRTL ? styles.rtl : styles.ltr} ${className ?? ''}`}>
        {syllables.join('')}
      </span>
    );
  }

  return (
    <span className={`${styles.container} ${isRTL ? styles.rtl : styles.ltr} ${className ?? ''}`}>
      {syllables.map((syl, i) => (
        <span
          key={i}
          className={i === currentIndex ? styles.highlighted : styles.syllable}
        >
          {syl}
        </span>
      ))}
    </span>
  );
}
