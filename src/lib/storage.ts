// Reads and writes the save on this device (localStorage). Nothing here ever leaves the phone.
import { freshState, notify, validateState, type GameState } from './logic';

const KEY = 'life-vi';

// A save that fails validation is kept under a side key and the app starts fresh, so nothing is silently lost
export function loadSave(now: number): GameState {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage blocked: start fresh, writeSave reports it */ }
  if (!raw) return freshState(now);
  try {
    return validateState(JSON.parse(raw));
  } catch {
    try { localStorage.setItem(`${KEY}-unreadable-${now}`, raw); } catch { /* nothing more we can do */ }
    const s = freshState(now);
    notify(s, 'LIFE VI', 'Your saved data could not be read, so the app started fresh. A copy of the old data was kept on this device.', now);
    return s;
  }
}

export function writeSave(s: GameState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(): void {
  try { localStorage.removeItem(KEY); } catch { /* the fresh state written next overwrites it anyway */ }
}
