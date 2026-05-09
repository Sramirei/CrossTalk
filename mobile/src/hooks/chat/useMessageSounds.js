import { useCallback } from 'react';
import { Vibration } from 'react-native';

// Stub minimo: sin assets externos. Vibracion al recibir.
export function useMessageSounds() {
  const playSendSound    = useCallback(() => { /* no-op: sin assets */ }, []);
  const playReceiveSound = useCallback(() => { try { Vibration.vibrate(30); } catch { /**/ } }, []);
  return { playSendSound, playReceiveSound };
}
