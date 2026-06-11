import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHebrewSpeech } from '../hooks/useHebrewSpeech';
import styles from './WelcomePage.module.css';

const SECTIONS = [
  {
    path: '/alephbet',
    emoji: '📖',
    titleHe: 'אָלֶף-בֵּית',
    titleEn: 'The Alphabet',
    color: '#E84393',
    description: 'Learn the Hebrew letters',
  },
  {
    path: '/vocabulary',
    emoji: '🌍',
    titleHe: 'מִלִּים',
    titleEn: 'Hebrew Words',
    color: '#00BCD4',
    description: 'English & Hebrew word pairs',
  },
  {
    path: '/pronunciation',
    emoji: '🗣️',
    titleHe: 'הֲגִיָּה',
    titleEn: 'How to Speak',
    color: '#4ADE80',
    description: 'Sounds & pronunciation',
  },
  {
    path: '/puzzle',
    emoji: '🎮',
    titleHe: 'מִשְׂחָק',
    titleEn: 'Word Game',
    color: '#FFD700',
    description: 'Spell Hebrew words!',
  },
];

const STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  top: (i * 3.3) % 100,
  left: (i * 7.1) % 100,
  delay: (i * 0.11) % 3,
  size: 2 + (i % 4),
}));

export function WelcomePage() {
  const navigate = useNavigate();
  const speech = useHebrewSpeech();
  const greeted = useRef(false);
  const speechRef = useRef(speech);
  speechRef.current = speech;

  useEffect(() => {
    const onFirst = () => {
      if (greeted.current) return;
      greeted.current = true;
      speechRef.current.speakHebrew('שָׁלוֹם! בָּרוּךְ הַבָּא ללמוד עברית!');
      document.removeEventListener('pointerdown', onFirst);
    };
    document.addEventListener('pointerdown', onFirst);
    return () => {
      document.removeEventListener('pointerdown', onFirst);
      speechRef.current.stop();
    };
  }, []);

  return (
    <div className={styles.page}>
      {/* Decorative stars */}
      {STARS.map(s => (
        <div
          key={s.id}
          className={styles.star}
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      <header className={styles.header}>
        <div className={styles.greeting}>
          <span className={`${styles.shalom} hebrew`}>שָׁלוֹם! 👋</span>
          <h1 className={styles.title}>Learning Hebrew</h1>
          <p className={styles.subtitle}>לומד עברית</p>
        </div>
        <p className={styles.hint}>Tap anywhere to hear a greeting!</p>
      </header>

      <main className={styles.grid}>
        {SECTIONS.map(sec => (
          <button
            key={sec.path}
            className={styles.sectionBtn}
            style={{ '--color': sec.color } as React.CSSProperties}
            onClick={() => navigate(sec.path)}
          >
            <span className={styles.sectionEmoji}>{sec.emoji}</span>
            <span className={`${styles.sectionHe} hebrew`}>{sec.titleHe}</span>
            <span className={styles.sectionEn}>{sec.titleEn}</span>
            <span className={styles.sectionDesc}>{sec.description}</span>
          </button>
        ))}
      </main>
    </div>
  );
}
