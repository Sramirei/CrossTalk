import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'crosstalk:';

export const cache = {
  async get(key) {
    try {
      const raw = await AsyncStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  async set(key, value) {
    try { await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /**/ }
  },
  async remove(key) {
    try { await AsyncStorage.removeItem(PREFIX + key); } catch { /**/ }
  },
};
