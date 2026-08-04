import { useState, useRef, useEffect } from 'react';
import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';

export interface UseHebrewSpeechReturn {
  isPlaying: boolean;
  speakHebrew: (text: string, onDone?: () => void) => void;
  speakEnglish: (text: string, onDone?: () => void) => void;
  stop: () => void;
  supported: boolean;
}

interface TtsSpeakResult {
  success: boolean;
  reason?: string;
}

interface TtsPluginInterface {
  speak(options: { text: string; lang: string; rate?: number; pitch?: number }): Promise<TtsSpeakResult>;
  stop(): Promise<void>;
  addListener(eventName: 'ttsDone', listenerFunc: () => void): Promise<PluginListenerHandle>;
}

const Tts = registerPlugin<TtsPluginInterface>('Tts');
const isNative = Capacitor.isNativePlatform();

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(v => v.lang === lang) ??
    voices.find(v => v.lang.startsWith(lang.split('-')[0])) ??
    null
  );
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const lc = (v: SpeechSynthesisVoice) => v.name.toLowerCase();
  return (
    voices.find(v => lc(v).includes('natural')) ??
    voices.find(v => lc(v) === 'google us english') ??
    voices.find(v => v.lang === 'en-US') ??
    voices.find(v => v.lang.startsWith('en')) ??
    null
  );
}

export function useHebrewSpeech(): UseHebrewSpeechReturn {
  const supported =
    isNative || (typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [isPlaying, setIsPlaying] = useState(false);
  const cancelledRef = useRef(false);
  const onDoneRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    if (isNative) {
      const listener = Tts.addListener('ttsDone', () => {
        setIsPlaying(false);
        const done = onDoneRef.current;
        onDoneRef.current = undefined;
        if (!cancelledRef.current) done?.();
      });
      return () => {
        listener.then(handle => handle.remove());
        Tts.stop();
      };
    }

    if (!supported) return;
    window.speechSynthesis.getVoices();
    const handler = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', handler);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handler);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = () => {
    cancelledRef.current = true;
    onDoneRef.current = undefined;
    if (isNative) {
      Tts.stop();
    } else if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const speakNative = (text: string, lang: string, rate: number, pitch: number, onDone?: () => void) => {
    cancelledRef.current = false;
    onDoneRef.current = onDone;
    setIsPlaying(true);
    Tts.speak({ text, lang, rate, pitch }).then(result => {
      if (!result.success) {
        setIsPlaying(false);
        onDoneRef.current = undefined;
        if (!cancelledRef.current) onDone?.();
      }
    });
  };

  const speakHebrew = (text: string, onDone?: () => void) => {
    if (!supported) return;

    if (isNative) {
      speakNative(text, 'he-IL', 0.75, 1.1, onDone);
      return;
    }

    cancelledRef.current = false;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'he-IL';
    utterance.rate = 0.75;
    utterance.pitch = 1.1;
    const voice = pickVoice('he-IL');
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setIsPlaying(true);
    const cleanup = () => {
      setIsPlaying(false);
      if (!cancelledRef.current) onDone?.();
    };
    utterance.onend = cleanup;
    utterance.onerror = () => {
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const speakEnglish = (text: string, onDone?: () => void) => {
    if (!supported) return;

    if (isNative) {
      speakNative(text, 'en-US', 0.9, 1.0, onDone);
      return;
    }

    cancelledRef.current = false;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    const voice = pickEnglishVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setIsPlaying(true);
    const cleanup = () => {
      setIsPlaying(false);
      if (!cancelledRef.current) onDone?.();
    };
    utterance.onend = cleanup;
    utterance.onerror = () => {
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  return { isPlaying, speakHebrew, speakEnglish, stop, supported };
}
