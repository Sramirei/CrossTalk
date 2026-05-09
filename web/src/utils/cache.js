// Persistencia simple sobre localStorage
const PREFIX = 'crosstalk:';

export const cache = {
  get(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* quota exceeded, ignore */
    }
  },
  remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch { /**/ }
  },
};
