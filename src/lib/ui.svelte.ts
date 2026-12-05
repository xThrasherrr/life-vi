// What's on screen: the open tab and sheet, the selected mission, the mission-complete card and text for screen readers. Never saved.
import { game } from './game.svelte';
import type { Mission, Stat } from './logic';

export type Sheet = 'alerts' | 'form' | 'settings';
export interface Completed { title: string; wasLate: boolean }

class Ui {
  tab = $state<'missions' | 'skills'>('missions');
  selectedId = $state<number | null>(null);
  sheet = $state<Sheet | null>(null);
  editingId = $state<number | null>(null); // the mission the form edits; null adds a new one
  completed = $state<Completed | null>(null);
  spoken = $state(''); // read out by the live region in App
  pulse = $state<Record<Stat, number>>({ health: 0, energy: 0, focus: 0 }); // a bump flashes that bar

  // The selected mission, or the first open one when nothing valid is selected
  selected = $derived.by(() => {
    const ms = game.s.missions;
    return ms.find((m) => m.id === this.selectedId) ?? ms.find((m) => m.status === 'open') ?? ms[0] ?? null;
  });

  openForm(m: Mission | null): void {
    this.editingId = m?.id ?? null;
    this.sheet = 'form';
  }

  // Closing Alerts counts as reading them
  closeSheet(): void {
    if (this.sheet === 'alerts') game.markAllRead();
    this.sheet = null;
  }

  // Escape closes the top layer a person opened; sleep, burnout and the intro stay until answered
  closeTop(): void {
    if (this.completed) this.completed = null;
    else if (this.sheet) this.closeSheet();
  }

  // The same text twice wouldn't change the region, so it gets a trailing no-break space to be read again
  say(text: string): void {
    this.spoken = text === this.spoken ? `${text} ` : text;
  }
}

export const ui = new Ui();
