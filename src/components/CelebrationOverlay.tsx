import { useMemo } from 'react';
import styles from './CelebrationOverlay.module.css';

const CONFETTI_COLORS = ['#FF2D78', '#00E5FF', '#FFD700', '#4ADE80', '#FF8C42', '#A855F7', '#38BDF8'];

interface Particle {
  id: number;
  left: number;
  delay: number;
  color: string;
  w: number;
  h: number;
  duration: number;
}

interface Props {
  visible: boolean;
}

export function CelebrationOverlay({ visible }: Props) {
  const particles = useMemo<Particle[]>(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: (i * 2.53) % 100,
      delay: (i * 0.052) % 1.2,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      w: 6 + (i % 5) * 2,
      h: 8 + (i % 4) * 3,
      duration: 1.8 + (i % 6) * 0.2,
    })),
  []);

  if (!visible) return null;

  return (
    <div className={styles.overlay}>
      {particles.map(p => (
        <div
          key={p.id}
          className={styles.particle}
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            backgroundColor: p.color,
            width: `${p.w}px`,
            height: `${p.h}px`,
          }}
        />
      ))}
      <div className={styles.message}>
        <div className={styles.stars}>⭐ ⭐ ⭐</div>
        <div className={`${styles.textHe} hebrew`}>כָּל הַכָּבוֹד!</div>
        <div className={styles.textEn}>Gut gemacht!</div>
      </div>
    </div>
  );
}
