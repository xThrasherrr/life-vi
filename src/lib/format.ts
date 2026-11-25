// Turns times and missions into the short text the HUD shows: clock, deadlines, wheel tags and categories.
import { DAY, HOUR, ICONS, dayKey, lateText, shortLate, startOfDay, type Mission } from './logic';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const fmtTime = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const clockText = (ms: number) => `${DAYS[new Date(ms).getDay()]} ${fmtTime(ms)}`;

export function fmtWhen(ms: number, now: number): string {
  return dayKey(ms) === dayKey(now) ? fmtTime(ms) : clockText(ms);
}

// <input type="datetime-local"> works in local "YYYY-MM-DDTHH:MM" strings
export function toLocalInput(ms: number): string {
  const d = new Date(ms), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
export function fromLocalInput(v: string): number | null {
  return v ? new Date(v).getTime() : null;
}

export const isLate = (m: Mission, now: number) => m.status === 'open' && m.due !== null && now > m.due;

export function statusText(m: Mission, now: number): string {
  if (m.status === 'done') return m.daily ? 'Done today' : 'Done';
  if (m.due === null) return 'Anytime';
  if (now > m.due) return lateText(now - m.due);
  if (dayKey(m.due) === dayKey(now)) return `Due ${fmtTime(m.due)}`;
  if (dayKey(m.due) === dayKey(startOfDay(now) + DAY + HOUR)) return `Due tomorrow ${fmtTime(m.due)}`;
  return `Due ${new Date(m.due).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}`;
}

// The short label on a wheel tile
export function tagText(m: Mission, now: number): string {
  if (m.status === 'done') return 'Done';
  if (m.due === null) return 'Anytime';
  if (now > m.due) return shortLate(now - m.due);
  if (dayKey(m.due) === dayKey(now)) return fmtTime(m.due).replace(/:00(?=\s)/, '');
  return new Date(m.due).toLocaleDateString([], { weekday: 'short' });
}

export function categoryText(m: Mission): string {
  const cat = ICONS[m.icon];
  return m.daily ? `Daily ${cat.toLowerCase()}` : cat;
}
