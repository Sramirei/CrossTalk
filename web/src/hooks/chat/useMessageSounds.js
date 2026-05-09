import { useCallback, useRef } from 'react';

// Sonidos breves usando WebAudio (sin assets externos)
function tone(freq, duration = 0.08, type = 'sine', vol = 0.05) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = vol;
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => ctx.close();
  } catch { /* no audio */ }
}

export function useMessageSounds() {
  const lastSent = useRef(0);

  const playSendSound = useCallback(() => {
    const now = Date.now();
    if (now - lastSent.current < 80) return;
    lastSent.current = now;
    tone(880, 0.06, 'triangle');
  }, []);

  const playReceiveSound = useCallback(() => {
    tone(440, 0.1, 'sine');
  }, []);

  return { playSendSound, playReceiveSound };
}
