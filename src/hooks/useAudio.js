import { useRef, useCallback, useEffect } from 'react';

export function useAudio() {
  const contextRef = useRef(null);
  const oscillatorRef = useRef(null);
  const gainRef = useRef(null);
  const pannerRef = useRef(null);

  const stopTone = useCallback(() => {
    if (gainRef.current && contextRef.current) {
      gainRef.current.gain.exponentialRampToValueAtTime(
        0.00001,
        contextRef.current.currentTime + 0.1
      );
      oscillatorRef.current?.stop(contextRef.current.currentTime + 0.1);
      oscillatorRef.current = null;
      gainRef.current = null;
      pannerRef.current = null;
    }
  }, []);

  const startTone = useCallback((frequency, decibels = 0, ear = 'right') => {
    stopTone();

    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    const context = contextRef.current;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const panner = context.createStereoPanner();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.value = Math.pow(10, decibels / 20);
    panner.pan.value = ear === 'right' ? 1.0 : -1.0;

    oscillator.connect(gain);
    gain.connect(panner);
    panner.connect(context.destination);
    oscillator.start();

    oscillatorRef.current = oscillator;
    gainRef.current = gain;
    pannerRef.current = panner;
  }, [stopTone]);

  const setVolume = useCallback((decibels) => {
    if (gainRef.current && contextRef.current) {
      gainRef.current.gain.setValueAtTime(
        Math.pow(10, decibels / 20),
        contextRef.current.currentTime
      );
    }
  }, []);

  useEffect(() => {
    return () => stopTone();
  }, [stopTone]);

  return { startTone, stopTone, setVolume };
}
