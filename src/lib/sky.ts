// The sky tint behind the HUD: blends a three-colour gradient through the day so the screen follows the real time.
const SKY: [number, [string, string, string]][] = [
  [0, ['#0b1530', '#15224a', '#24305c']], [5, ['#1b2452', '#4b4180', '#b7849c']], [7, ['#5e93d2', '#e9bfa0', '#f6dab6']],
  [12, ['#3a88da', '#8cc0ee', '#d5eaf9']], [17, ['#4778c4', '#dda57e', '#f3cb98']], [19.5, ['#2a2d69', '#a9557c', '#e9845c']],
  [21, ['#101a3c', '#1f2b5c', '#2f3b6c']], [24, ['#0b1530', '#15224a', '#24305c']],
];

function hexLerp(a: string, b: string, f: number): string {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map((sh) => {
    const x = (pa >> sh) & 255, y = (pb >> sh) & 255;
    return Math.round(x + (y - x) * f).toString(16).padStart(2, '0');
  }).join('');
}

const hourOf = (ms: number) => { const d = new Date(ms); return d.getHours() + d.getMinutes() / 60; };

export function skyAt(ms: number): string[] {
  const h = hourOf(ms);
  let i = 0;
  while (SKY[i + 1][0] <= h) i++;
  const [h0, c0] = SKY[i], [h1, c1] = SKY[i + 1];
  return c0.map((c, j) => hexLerp(c, c1[j], (h - h0) / (h1 - h0)));
}

// Strongest at midday, faint at night
export function tintOpacity(ms: number): string {
  return (0.08 + Math.max(0, Math.sin(((hourOf(ms) - 6) / 12) * Math.PI)) * 0.2).toFixed(3);
}
