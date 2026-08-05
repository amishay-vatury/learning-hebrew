import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { alphabet } from '../data/alphabet';
import type { AlephBetLetter } from '../data/alphabet';
import { useHebrewSpeech } from '../hooks/useHebrewSpeech';
import styles from './PronunciationPage.module.css';

type LetterGroup = 'all' | 'gutturals' | 'finals';

const GUTTURAL_IDS = ['aleph', 'he', 'chet', 'ayin'];
const FINAL_IDS = ['kaf', 'mem', 'nun', 'pe', 'tzadi'];

const GROUP_LABELS: Record<LetterGroup, { label: string; emoji: string }> = {
  all:      { label: 'Alle Buchstaben', emoji: '🔤' },
  gutturals: { label: 'Kehllaute', emoji: '🗣️' },
  finals:   { label: 'Schlussformen', emoji: '🔚' },
};

export function PronunciationPage() {
  const navigate = useNavigate();
  const [group, setGroup] = useState<LetterGroup>('all');
  const [selected, setSelected] = useState<AlephBetLetter | null>(null);
  const speech = useHebrewSpeech();
  const speechRef = useRef(speech);
  speechRef.current = speech;

  useEffect(() => {
    return () => { speechRef.current.stop(); };
  }, []);

  const filteredLetters = alphabet.filter(l => {
    if (group === 'gutturals') return GUTTURAL_IDS.includes(l.id);
    if (group === 'finals') return FINAL_IDS.includes(l.id);
    return true;
  });

  const handleSelect = (letter: AlephBetLetter) => {
    setSelected(letter);
    speech.stop();
    speech.speakHebrew(letter.narratedText);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>🏠 Start</button>
        <div className={styles.headerText}>
          <span className={`${styles.pageTitleHe} hebrew`}>הֲגִיָּה</span>
          <span className={styles.pageTitleEn}>Aussprache</span>
        </div>
        <div className={styles.spacer} />
      </header>

      <div className={styles.content}>
        {/* Letter grid ("keyboard") — right side */}
        <div className={styles.gridColumn}>
          <div className={styles.tabs} role="tablist">
            {(Object.keys(GROUP_LABELS) as LetterGroup[]).map(g => (
              <button
                key={g}
                role="tab"
                aria-selected={g === group}
                className={`${styles.tab} ${g === group ? styles.tabActive : ''}`}
                onClick={() => { setGroup(g); setSelected(null); speech.stop(); }}
              >
                <span>{GROUP_LABELS[g].emoji}</span>
                <span>{GROUP_LABELS[g].label}</span>
              </button>
            ))}
          </div>

          <div className={styles.grid} role="listbox" aria-label="Hebräische Buchstaben">
            {filteredLetters.map(letter => (
              <button
                key={letter.id}
                role="option"
                aria-selected={selected?.id === letter.id}
                className={`${styles.tile} ${selected?.id === letter.id ? styles.tileActive : ''}`}
                style={selected?.id === letter.id
                  ? { '--tile-color': letter.accentColor } as React.CSSProperties
                  : undefined}
                onClick={() => handleSelect(letter)}
              >
                <span className={`${styles.tileChar} hebrew`}>
                  {group === 'finals' && letter.finalForm ? letter.finalForm : letter.letter}
                </span>
                <span className={styles.tileName}>
                  {group === 'finals' && letter.finalForm ? `${letter.nameTranslit} sofit` : letter.nameTranslit}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Detail panel — left side, always in view (no scrolling needed) */}
        <div className={styles.detailColumn}>
          {selected ? (
            <div className={styles.panel} key={selected.id}>
              <div className={styles.panelTop}>
                <span
                  className={`${styles.panelLetter} hebrew`}
                  style={{ color: selected.accentColor }}
                >
                  {selected.letter}
                </span>
                {selected.finalForm && (
                  <div className={styles.finalFormWrap}>
                    <span className={styles.finalLabel}>Schlussform:</span>
                    <span className={`${styles.finalChar} hebrew`}>{selected.finalForm}</span>
                  </div>
                )}
              </div>

              <div className={styles.panelInfo}>
                <div className={styles.panelNames}>
                  <span className={`${styles.nameHe} hebrew`}>{selected.nameHebrew}</span>
                  <span className={styles.nameEn}>{selected.nameTranslit}</span>
                </div>
                <p className={styles.soundDesc}>{selected.soundDescription}</p>
                <div className={styles.exampleRow}>
                  <span className={styles.exEmoji}>{selected.exampleEmoji}</span>
                  <span className={`${styles.exHebrew} hebrew`}>{selected.exampleWordHebrew}</span>
                  <span className={styles.exEnglish}>— {selected.exampleWordGerman}</span>
                </div>
              </div>

              <button
                className={`${styles.hearBtn} ${speech.isPlaying ? styles.playing : ''}`}
                style={{ '--btn-color': selected.accentColor } as React.CSSProperties}
                onClick={() => speech.speakHebrew(selected.narratedText)}
              >
                🔊 Anhören!
              </button>
            </div>
          ) : (
            <p className={styles.hint}>Tippe einen Buchstaben an, um ihn zu hören und Details zu sehen</p>
          )}
        </div>
      </div>
    </div>
  );
}
