// The live game: the save as reactive state, the clock, and every action a tap can take. Each action saves to this device.
import * as L from './logic';
import { clearSave, loadSave, writeSave } from './storage';

class Game {
  s = $state<L.GameState>(loadSave(Date.now()));
  now = $state(Date.now());
  gap = $state<L.Gap | null>(null); // a long absence waiting on "were you asleep?"
  epoch = $state(0); // goes up when the whole save is replaced, so the screen starts over
  #saveFailed = false;

  reasons = $derived(L.wantedReasons(this.s, this.now));
  unread = $derived(L.unreadCount(this.s));
  streak = $derived(L.streakCount(this.s, this.now));
  sleeping = $derived(this.s.sleepStart !== null);
  burntOut = $derived(this.s.burnt && this.s.sleepStart === null);

  save(): void {
    if (writeSave(this.s)) {
      this.#saveFailed = false;
    } else if (!this.#saveFailed) {
      this.#saveFailed = true;
      L.notify(this.s, 'LIFE VI', "This browser isn't letting the app save. Private browsing can cause this, and your progress will be lost when you close the page.", Date.now());
    }
  }

  #at(): number {
    this.now = Date.now();
    return this.now;
  }

  // The clock: drain up to now, unless the intro or the "were you asleep?" question is waiting on an answer
  update(): void {
    const now = this.#at();
    if (this.gap || !this.s.seenIntro) return;
    const gap = L.pendingGap(this.s, now);
    if (gap) {
      this.gap = gap;
      return;
    }
    L.tick(this.s, now);
    this.save();
  }

  log(kind: L.LogKind): L.LogResult | null {
    const now = this.#at();
    L.tick(this.s, now);
    const r = L.logItem(this.s, kind, now);
    this.save();
    return r;
  }

  complete(id: number) {
    const now = this.#at();
    L.tick(this.s, now);
    const r = L.completeMission(this.s, id, now);
    if (r) this.save();
    return r;
  }

  sleep(): void { L.startSleep(this.s, this.#at()); this.save(); }
  wake(): void { L.wake(this.s, this.#at()); this.save(); }
  cancelSleep(): void { L.cancelSleep(this.s, this.#at()); this.save(); }

  finishIntro(): void {
    this.s.seenIntro = true;
    this.save();
    this.update();
  }

  answerGap(slept: boolean): void {
    if (this.gap && slept) L.acceptGapAsSleep(this.s, this.gap);
    this.gap = null;
    L.tick(this.s, this.#at());
    this.save();
  }

  // Throws with a message for the person when the input is invalid
  saveMission(id: number | null, input: L.MissionInput): L.Mission {
    const now = this.#at();
    L.tick(this.s, now);
    const m = id === null ? L.addMission(this.s, input, now) : L.editMission(this.s, id, input, now);
    this.save();
    return m;
  }

  deleteMission(id: number): void { L.deleteMission(this.s, id); this.save(); }

  // Throws with a message for the person when the name is invalid
  setRelationship(on: boolean, name?: string): void {
    L.setRelationship(this.s, on, name);
    this.save();
  }

  // Throws with a message for the person when the input is invalid
  saveTask(id: number | null, input: L.TaskInput): L.RelTask {
    L.tick(this.s, this.#at());
    const t = id === null ? L.addTask(this.s, input) : L.editTask(this.s, id, input);
    this.save();
    return t;
  }

  completeTask(id: number): L.RelTask | null {
    const now = this.#at();
    L.tick(this.s, now);
    const t = L.completeTask(this.s, id, now);
    if (t) this.save();
    return t;
  }

  deleteTask(id: number): void { L.deleteTask(this.s, id); this.save(); }
  markAllRead(): void { L.markAllRead(this.s); this.save(); }
  backup(): string { return JSON.stringify(this.s, null, 2); }

  // `backup` has already passed validateState. It resumes from now, with no drain for the time since it was saved.
  restore(backup: L.GameState): void {
    const now = this.#at();
    this.s = Object.assign(backup, { last: now, sleepStart: null, focusUntil: null, seenIntro: true });
    L.rollover(this.s, now, false);
    this.gap = null;
    this.epoch++;
    this.save();
  }

  erase(): void {
    clearSave();
    this.s = L.freshState(this.#at());
    this.gap = null;
    this.epoch++;
    this.save();
  }
}

export const game = new Game();
