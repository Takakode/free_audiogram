import { useRef, useCallback, useEffect } from 'react';

export function useAudio() {
  const contextRef = useRef(null);
  const oscillatorRef = useRef(null);
  const gainRef = useRef(null);

  const stopTone = useCallback(() => {
    if (gainRef.current && contextRef.current) {
      gainRef.current.gain.exponentialRampToValueAtTime(
        0.00001,
        contextRef.current.currentTime + 0.1
      );
      oscillatorRef.current?.stop(contextRef.current.currentTime + 0.1);
      oscillatorRef.current = null;
      gainRef.current = null;
    }
  }, []);

  const startTone = useCallback((frequency, decibels = 0) => {
    stopTone();

    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    const context = contextRef.current;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    // Convert dB HL to linear gain: amplitude = 10^(dB/20)
    gain.gain.value = Math.pow(10, decibels / 20);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();

    oscillatorRef.current = oscillator;
    gainRef.current = gain;
  }, [stopTone]);

  useEffect(() => {
    return () => stopTone();
  }, [stopTone]);

  return { startTone, stopTone };
}
