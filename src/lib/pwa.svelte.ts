// The parts that make the site act like an installed app: the Install button prompt, the offline worker and persistent storage.
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<unknown>;
}

// Chrome offers this event when the app can be installed; Safari never does, so the Install button only shows on Android and desktop
export const install = $state({ prompt: null as InstallPromptEvent | null });

export async function promptInstall(): Promise<void> {
  const p = install.prompt;
  if (!p) return;
  p.prompt();
  try { await p.userChoice; } catch { /* dismissed */ }
  install.prompt = null;
}

export function setUpPwa(): void {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    install.prompt = e as InstallPromptEvent;
  });
  // Only in a build: a worker caching the dev server's files would serve stale code while developing
  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (import.meta.env.PROD && secure && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* offline support is a bonus, not required */ });
  }
  navigator.storage?.persist?.().catch(() => {});
}
