// Game rules for LIFE VI: stat drain, sleep, items, missions, wanted level, the relationship, alerts and save-file validation. No DOM here.

export const HOUR = 3600e3;
export const DAY = 24 * HOUR;
export const DRAIN = { health: 2, energy: 5, focus: 6 }; // points lost per hour awake
export const MAX_STARS = 6;
export const MAX_MISSIONS = 8;
export const MAX_ALERTS = 40;
export const MAX_TITLE = 40;
export const FOCUS_MS = 25 * 60e3;
export const REWARD = { focus: 20, respect: 50, discipline: 30 }; // a full focus session; a finished mission's Respect and Discipline XP
export const MAX_NAME = 20;
export const MAX_NOTE = 140;
export const MAX_TASKS = 12; // open relationship tasks at a time
export const MAX_TASKS_KEPT = 2 * MAX_TASKS; // open plus finished today, so a busy day can't grow the save without limit
export const LOVE = { start: 50, task: 10, idle: 5, respect: 25 }; // starting rating; per task finished; lost per day with none; Respect per task
export const LOVE_LEVELS = [
  { name: 'Running on Fumes', icon: 'heart-crack' },
  { name: 'Just Getting By', icon: 'heart-crack' },
  { name: 'Head Over Heels', icon: 'heart' },
  { name: 'On Fire', icon: 'flame' },
] as const;
// What the partner says when the rating drops into a level, keyed by the level it drops to
const LOVE_DROP: Record<number, string> = {
  1: "I feel like I'm running on empty here. Do you even notice me?",
  2: "We've barely seen each other lately. Is everything okay?",
  3: "Miss you. Let's do something together soon.",
};
export const GAP_ASK_MS = 4 * HOUR; // away this long and we ask whether it was sleep
export const MAX_SLEEP_HOURS = 12;
export const ICONS = {
  shirt: 'Chores', phone: 'Family', dumbbell: 'Fitness', 'book-open': 'Growth',
  briefcase: 'Work', 'heart-pulse': 'Health', users: 'Social', wallet: 'Money',
  house: 'Home', 'graduation-cap': 'School', car: 'Errands', 'chef-hat': 'Food',
} as const;
export const ITEMS = {
  meal: { stat: 'health', amount: 15 },
  water: { stat: 'health', amount: 5 },
  walk: { stat: 'energy', amount: 10 },
} as const;

export type Stat = 'health' | 'energy' | 'focus';
export type SkillName = 'stamina' | 'sleep' | 'discipline';
export type MissionIcon = keyof typeof ICONS;
export type ItemKind = keyof typeof ITEMS;
export type LogKind = ItemKind | 'focus';

export interface Mission {
  id: number;
  title: string;
  icon: MissionIcon;
  due: number | null;
  daily: boolean;
  status: 'open' | 'done';
  doneAt: number | null;
  lateNotified: boolean;
}
export interface RelTask { id: number; title: string; note: string; status: 'open' | 'done'; doneAt: number | null }
export interface Relationship {
  on: boolean;
  name: string;
  love: number; // 0-100
  doneDay: string | null; // the last day a task was finished, so that day doesn't drain
  tasks: RelTask[];
}
export interface TaskInput { title: string; note: string }
export interface Alert { id: number; from: string; msg: string; at: number; read: boolean }
export interface Skill { lv: number; xp: number }
export interface GameState {
  v: 1;
  last: number;
  day: string;
  stats: Record<Stat, number>;
  respect: number;
  streak: { count: number; day: string | null };
  skills: Record<SkillName, Skill>;
  missions: Mission[];
  alerts: Alert[];
  nextId: number;
  focusUntil: number | null;
  sleepStart: number | null;
  burnt: boolean;
  warned: Record<Stat, boolean>;
  seenIntro: boolean;
  rel: Relationship;
}
export interface Gap { from: number; to: number }
export interface WantedReason { key: string; missionId: number | null; icon: MissionIcon | 'moon'; text: string }
export interface LogResult { stat: Stat; gained: number; started?: boolean; stopped?: boolean }
export interface MissionInput { title: string; icon: string; due: number | null; daily: boolean }

const STATS: Stat[] = ['health', 'energy', 'focus'];
export const STAT_NAMES: Record<Stat, string> = { health: 'Health', energy: 'Energy', focus: 'Focus' };
export const SKILLS: SkillName[] = ['stamina', 'sleep', 'discipline'];
export const SKILL_NAMES: Record<SkillName, string> = { stamina: 'Stamina', sleep: 'Sleep', discipline: 'Discipline' };
const LOW: Record<Stat, [string, string]> = {
  health: ['Your Body', 'Health is low. Eat something real and drink some water.'],
  energy: ['Your Legs', 'Energy is low. A walk or a nap would fix this.'],
  focus: ['Your Brain', 'Focus is gone. Put the phone down for 25 minutes.'],
};

const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
const yesterdayKey = (ms: number) => dayKey(startOfDay(ms) - 1);
// A moment early tomorrow; the extra hour keeps it on tomorrow when the clocks change
export const tomorrow = (ms: number) => startOfDay(ms) + DAY + HOUR;
export const isLate = (m: Mission, now: number) => m.status === 'open' && m.due !== null && now > m.due;

export function freshState(now: number): GameState {
  return {
    v: 1,
    last: now,
    day: dayKey(now),
    stats: { health: 70, energy: 70, focus: 70 },
    respect: 0,
    streak: { count: 0, day: null },
    skills: { stamina: { lv: 1, xp: 0 }, sleep: { lv: 1, xp: 0 }, discipline: { lv: 1, xp: 0 } },
    missions: [],
    alerts: [],
    nextId: 1,
    focusUntil: null,
    sleepStart: null,
    burnt: false,
    warned: { health: false, energy: false, focus: false },
    seenIntro: false,
    rel: { on: false, name: '', love: LOVE.start, doneDay: null, tasks: [] },
  };
}

export function notify(s: GameState, from: string, msg: string, now: number): void {
  s.alerts.unshift({ id: s.nextId++, from, msg, at: now, read: false });
  if (s.alerts.length > MAX_ALERTS) s.alerts.length = MAX_ALERTS;
}
export const unreadCount = (s: GameState): number => s.alerts.filter((a) => !a.read).length;
export function markAllRead(s: GameState): void { for (const a of s.alerts) a.read = true; }

function bump(s: GameState, stat: Stat, n: number) { s.stats[stat] = clamp(s.stats[stat] + n); }
function gainXp(s: GameState, skill: SkillName, n: number, now: number) {
  const k = s.skills[skill];
  k.xp += n;
  while (k.xp >= 100) {
    k.xp -= 100;
    k.lv++;
    notify(s, 'Skill up', `${SKILL_NAMES[skill]} is now level ${k.lv}.`, now);
  }
}

function drain(s: GameState, from: number, to: number) {
  const hours = (to - from) / HOUR;
  s.stats.health = clamp(s.stats.health - DRAIN.health * hours);
  s.stats.energy = clamp(s.stats.energy - DRAIN.energy * hours);
  // Focus holds during a focus session and drains only for the time after it ended
  const focusFrom = s.focusUntil === null ? from : Math.max(from, Math.min(to, s.focusUntil));
  s.stats.focus = clamp(s.stats.focus - DRAIN.focus * ((to - focusFrom) / HOUR));
}

// Away long enough that we should ask whether the gap was sleep, before draining for it.
export function pendingGap(s: GameState, now: number): Gap | null {
  if (s.sleepStart !== null || s.burnt) return null;
  return now - s.last >= GAP_ASK_MS ? { from: s.last, to: now } : null;
}

// Advance the world to `now`: drain, finish focus sessions, roll the day, raise alerts.
export function tick(s: GameState, now: number): void {
  if (now < s.last) s.last = now; // device clock moved backwards: skip, don't refill
  if (s.sleepStart === null && !s.burnt) {
    drain(s, s.last, now);
    if (s.focusUntil !== null && now >= s.focusUntil) {
      s.focusUntil = null;
      bump(s, 'focus', REWARD.focus);
      gainXp(s, 'discipline', 15, now);
      notify(s, 'Your Brain', `Focus session done. +${REWARD.focus} Focus.`, now);
    }
  }
  s.last = now;
  rollover(s, now);
  for (const m of s.missions) {
    if (isLate(m, now) && !m.lateNotified) {
      m.lateNotified = true;
      notify(s, 'Dispatch', `Wanted level up. Suspect missed a deadline: ${m.title}.`, now);
    }
  }
  if (s.sleepStart === null) {
    for (const k of STATS) {
      const v = s.stats[k];
      if (v < 25 && !s.warned[k]) { s.warned[k] = true; notify(s, ...LOW[k], now); }
      else if (v > 40) s.warned[k] = false;
    }
    if (s.stats.energy <= 0 && !s.burnt) { s.burnt = true; s.focusUntil = null; }
  }
}

function sameTimeOn(dayStart: number, ms: number): number {
  const src = new Date(ms), d = new Date(dayStart);
  d.setHours(src.getHours(), src.getMinutes(), 0, 0);
  return d.getTime();
}

// New day: reopen daily missions, clear finished one-offs, report missed dailies.
// drainLove is off when a backup is restored, which resumes without counting the days since it was saved.
export function rollover(s: GameState, now: number, drainLove = true): void {
  const today = dayKey(now);
  if (s.day === today) return;
  const start = startOfDay(now);
  s.missions = s.missions.filter((m) => m.daily || m.status !== 'done' || (m.doneAt ?? 0) >= start);
  for (const m of s.missions) {
    if (!m.daily || m.due === null) continue;
    const doneBeforeToday = m.status === 'done' && (m.doneAt ?? 0) < start;
    if (m.due >= start && !doneBeforeToday) continue;
    if (m.status === 'open') notify(s, 'Dispatch', `You missed ${m.title} yesterday.`, now);
    if (m.due < start) m.due = sameTimeOn(start, m.due);
    m.status = 'open';
    m.doneAt = null;
    m.lateNotified = false;
  }
  relRollover(s, now, drainLove);
  s.day = today;
}

// Called by rollover before s.day moves on: clear tasks finished before today, and lose love for each day without one
function relRollover(s: GameState, now: number, drainLove: boolean): void {
  const r = s.rel;
  const start = startOfDay(now);
  r.tasks = r.tasks.filter((t) => t.status === 'open' || (t.doneAt ?? 0) >= start);
  if (!r.on || !drainLove) return;
  const [y, mo, d] = s.day.split('-').map(Number);
  const days = Math.round((start - new Date(y, mo - 1, d).getTime()) / DAY); // rounded: a clock change makes a day 23 or 25 hours
  const idle = Math.max(0, days - (r.doneDay === s.day ? 1 : 0));
  if (!idle) return;
  const before = loveLevel(r.love);
  r.love = clamp(r.love - LOVE.idle * idle);
  const after = loveLevel(r.love);
  if (after < before) notify(s, r.name, LOVE_DROP[after], now);
}

export function wantedReasons(s: GameState, now: number): WantedReason[] {
  const reasons: WantedReason[] = s.missions
    .filter((m) => isLate(m, now))
    .map((m) => ({ key: `m${m.id}`, missionId: m.id, icon: m.icon, text: `Suspect missed a deadline: ${m.title} (${lateText(now - (m.due as number))}).` }));
  const hour = new Date(now).getHours();
  if (s.sleepStart === null && hour < 5) reasons.push({ key: 'night', missionId: null, icon: 'moon', text: 'Suspect is still awake past midnight.' });
  return reasons;
}

export function streakCount(s: GameState, now: number): number {
  return s.streak.day === dayKey(now) || s.streak.day === yesterdayKey(now) ? s.streak.count : 0;
}

// Returns what the tap did, so the screen can show it: points gained (0 when the bar was already full), or a started focus session
export function logItem(s: GameState, kind: string, now: number): LogResult | null {
  if (kind === 'focus') {
    if (s.focusUntil !== null) return stopFocus(s, now);
    s.focusUntil = now + FOCUS_MS;
    return { stat: 'focus', gained: 0, started: true };
  }
  if (!Object.hasOwn(ITEMS, kind)) return null;
  const item = ITEMS[kind as ItemKind];
  const before = s.stats[item.stat];
  bump(s, item.stat, item.amount);
  if (kind === 'walk') gainXp(s, 'stamina', 10, now);
  return { stat: item.stat, gained: Math.round(s.stats[item.stat] - before), started: false };
}

// Stopping early pays the share of the focus reward earned so far; the Discipline bonus stays for full sessions
export function stopFocus(s: GameState, now: number): LogResult | null {
  if (s.focusUntil === null) return null;
  const elapsed = Math.min(Math.max(now - (s.focusUntil - FOCUS_MS), 0), FOCUS_MS);
  const before = s.stats.focus;
  bump(s, 'focus', REWARD.focus * (elapsed / FOCUS_MS));
  s.focusUntil = null;
  return { stat: 'focus', gained: Math.round(s.stats.focus - before), stopped: true };
}

function restoreFromSleep(s: GameState, hours: number, now: number): number {
  const h = Math.min(Math.max(hours, 0), MAX_SLEEP_HOURS);
  bump(s, 'health', Math.min(25, h * 3));
  bump(s, 'energy', h * 12.5);
  bump(s, 'focus', h * 12.5);
  if (h >= 7) gainXp(s, 'sleep', 25, now);
  s.burnt = false;
  s.focusUntil = null;
  s.last = now;
  notify(s, 'Your Body', `You slept ${durationText(h * HOUR)}. Health, Energy and Focus refilled.`, now);
  return h;
}
export function startSleep(s: GameState, now: number): void {
  tick(s, now);
  s.sleepStart = now;
  s.focusUntil = null;
}
export function wake(s: GameState, now: number): number {
  if (s.sleepStart === null) return 0;
  const hours = (now - s.sleepStart) / HOUR;
  s.sleepStart = null;
  const h = restoreFromSleep(s, hours, now);
  rollover(s, now);
  return h;
}
export function cancelSleep(s: GameState, now: number): void {
  // tapped Sleep by mistake: no refill, and no drain for the few minutes it was on
  s.sleepStart = null;
  s.last = now;
}
export function acceptGapAsSleep(s: GameState, gap: Gap): number {
  const h = restoreFromSleep(s, (gap.to - gap.from) / HOUR, gap.to);
  rollover(s, gap.to);
  return h;
}

export function cleanMissionInput(input: Partial<MissionInput>, now: number): Pick<Mission, 'title' | 'icon' | 'due' | 'daily'> {
  const title = String(input.title ?? '').trim().replace(/\s+/g, ' ');
  if (!title) throw new Error('Give the mission a name.');
  if (title.length > MAX_TITLE) throw new Error(`Keep the name to ${MAX_TITLE} characters.`);
  if (typeof input.icon !== 'string' || !Object.hasOwn(ICONS, input.icon)) throw new Error('Pick an icon.');
  const rawDue: unknown = input.due;
  const due = rawDue === null || rawDue === '' || rawDue === undefined ? null : Number(rawDue);
  if (due !== null && !Number.isFinite(due)) throw new Error('That deadline is not a valid date.');
  const daily = Boolean(input.daily);
  if (daily && due === null) throw new Error('A daily mission needs a time.');
  return { title, icon: input.icon as MissionIcon, due: daily ? nextDaily(due as number, now) : due, daily };
}
// A daily mission starts at its time today, or tomorrow if that time has already passed
function nextDaily(due: number, now: number): number {
  const today = sameTimeOn(startOfDay(now), due);
  return today > now ? today : sameTimeOn(tomorrow(now), due);
}
export function addMission(s: GameState, input: Partial<MissionInput>, now: number): Mission {
  if (s.missions.length >= MAX_MISSIONS) throw new Error(`You can have ${MAX_MISSIONS} missions at a time.`);
  const c = cleanMissionInput(input, now);
  const m: Mission = { id: s.nextId++, ...c, status: 'open', doneAt: null, lateNotified: c.due !== null && now > c.due };
  s.missions.push(m);
  return m;
}
export function editMission(s: GameState, id: number, input: Partial<MissionInput>, now: number): Mission {
  const m = s.missions.find((x) => x.id === id);
  if (!m) throw new Error('That mission no longer exists.');
  const c = cleanMissionInput(input, now);
  // A daily keeps today's deadline when its time is unchanged, so editing a late one can't push it to tomorrow
  if (m.daily && c.daily && m.due !== null && sameTimeOn(m.due, Number(input.due)) === m.due) c.due = m.due;
  Object.assign(m, { ...c, lateNotified: c.due !== null && now > c.due });
  return m;
}
export function deleteMission(s: GameState, id: number): void { s.missions = s.missions.filter((m) => m.id !== id); }

export function completeMission(s: GameState, id: number, now: number): { mission: Mission; wasLate: boolean } | null {
  const m = s.missions.find((x) => x.id === id);
  if (!m || m.status === 'done') return null;
  const wasLate = isLate(m, now);
  m.status = 'done';
  m.doneAt = now;
  s.respect += REWARD.respect;
  gainXp(s, 'discipline', REWARD.discipline, now);
  countForStreak(s, now);
  return { mission: m, wasLate };
}

function countForStreak(s: GameState, now: number): void {
  const today = dayKey(now);
  if (s.streak.day === today) return;
  s.streak.count = s.streak.day === yesterdayKey(now) ? s.streak.count + 1 : 1;
  s.streak.day = today;
}

// ---- The relationship: a partner's name, a love rating and tasks for them ----

// 1 to 4, from Running on Fumes to On Fire
export const loveLevel = (love: number): number => Math.min(4, Math.floor(love / 25) + 1);

const oneLine = (v: unknown) => String(v ?? '').trim().replace(/\s+/g, ' ');

// Turning it off keeps the name, tasks and rating for when it's turned back on
export function setRelationship(s: GameState, on: boolean, name?: string): void {
  if (on) {
    const n = oneLine(name);
    if (!n) throw new Error('Enter their name.');
    if (n.length > MAX_NAME) throw new Error(`Keep the name to ${MAX_NAME} characters.`);
    s.rel.name = n;
  }
  s.rel.on = on;
}

export function cleanTaskInput(input: Partial<TaskInput>): TaskInput {
  const title = oneLine(input.title);
  if (!title) throw new Error('Give the task a name.');
  if (title.length > MAX_TITLE) throw new Error(`Keep the name to ${MAX_TITLE} characters.`);
  const note = oneLine(input.note);
  if (note.length > MAX_NOTE) throw new Error(`Keep the description to ${MAX_NOTE} characters.`);
  return { title, note };
}
export function addTask(s: GameState, input: Partial<TaskInput>): RelTask {
  if (s.rel.tasks.filter((t) => t.status === 'open').length >= MAX_TASKS) throw new Error(`You can have ${MAX_TASKS} tasks at a time.`);
  if (s.rel.tasks.length >= MAX_TASKS_KEPT) throw new Error("That's plenty for today. Finished tasks clear tomorrow.");
  const t: RelTask = { id: s.nextId++, ...cleanTaskInput(input), status: 'open', doneAt: null };
  s.rel.tasks.push(t);
  return t;
}
export function editTask(s: GameState, id: number, input: Partial<TaskInput>): RelTask {
  const t = s.rel.tasks.find((x) => x.id === id);
  if (!t) throw new Error('That task no longer exists.');
  return Object.assign(t, cleanTaskInput(input));
}
export function deleteTask(s: GameState, id: number): void { s.rel.tasks = s.rel.tasks.filter((t) => t.id !== id); }

export function completeTask(s: GameState, id: number, now: number): RelTask | null {
  const t = s.rel.tasks.find((x) => x.id === id);
  if (!t || t.status === 'done') return null;
  t.status = 'done';
  t.doneAt = now;
  s.rel.love = clamp(s.rel.love + LOVE.task);
  s.rel.doneDay = dayKey(now);
  s.respect += LOVE.respect;
  countForStreak(s, now);
  return t;
}

export function durationText(ms: number): string {
  const mins = Math.max(0, Math.round(ms / 60e3));
  const h = Math.floor(mins / 60), m = mins % 60;
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
}
export function lateText(ms: number): string {
  const days = Math.floor(ms / DAY);
  if (days >= 1) return `${days} day${days > 1 ? 's' : ''} late`;
  const hours = Math.floor(ms / HOUR);
  if (hours >= 1) return `${hours} hour${hours > 1 ? 's' : ''} late`;
  return `${Math.max(1, Math.floor(ms / 60e3))} min late`;
}
export function shortLate(ms: number): string {
  const days = Math.floor(ms / DAY);
  if (days >= 1) return `${days}d late`;
  const hours = Math.floor(ms / HOUR);
  return hours >= 1 ? `${hours}h late` : 'Late';
}

// ---- Save-file validation: everything loaded from storage or a backup file passes through here ----

const isObj = (v: unknown): v is Record<string, any> => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const int = (v: unknown, lo: number, hi: number) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;
const time = (v: unknown) => num(v, 0, 8.64e15);
const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;

export function validateState(raw: unknown): GameState {
  const fail = (what: string): never => { throw new Error(`Save data is not valid (${what}).`); };
  if (!isObj(raw) || raw.v !== 1) return fail('version');
  const out = freshState(0);
  if (!time(raw.last)) fail('last');
  out.last = raw.last;
  if (!str(raw.day, 10) || !/^\d{4}-\d{2}-\d{2}$/.test(raw.day)) fail('day');
  out.day = raw.day;
  if (!isObj(raw.stats)) fail('stats');
  for (const k of STATS) { if (!num(raw.stats[k], 0, 100)) fail(`stats.${k}`); out.stats[k] = raw.stats[k]; }
  if (!int(raw.respect, 0, 1e9)) fail('respect');
  out.respect = raw.respect;
  if (!isObj(raw.streak) || !int(raw.streak.count, 0, 1e6) || !(raw.streak.day === null || (str(raw.streak.day, 10) && /^\d{4}-\d{2}-\d{2}$/.test(raw.streak.day)))) fail('streak');
  out.streak = { count: raw.streak.count, day: raw.streak.day };
  if (!isObj(raw.skills)) fail('skills');
  for (const k of SKILLS) {
    const sk = raw.skills[k];
    if (!isObj(sk) || !int(sk.lv, 1, 9999) || !num(sk.xp, 0, 99.999)) fail(`skills.${k}`);
    out.skills[k] = { lv: sk.lv, xp: sk.xp };
  }
  if (!int(raw.nextId, 1, 1e12)) fail('nextId');
  out.nextId = raw.nextId;
  if (!Array.isArray(raw.missions) || raw.missions.length > MAX_MISSIONS) fail('missions');
  const ids = new Set<number>();
  out.missions = raw.missions.map((m: unknown, i: number): Mission => {
    if (!isObj(m) || !int(m.id, 1, 1e12) || ids.has(m.id) || m.id >= raw.nextId) return fail(`missions[${i}].id`);
    ids.add(m.id);
    if (!str(m.title, MAX_TITLE) || !m.title.trim()) fail(`missions[${i}].title`);
    if (!Object.hasOwn(ICONS, m.icon)) fail(`missions[${i}].icon`);
    if (!(m.due === null || time(m.due))) fail(`missions[${i}].due`);
    if (typeof m.daily !== 'boolean' || (m.daily && m.due === null)) fail(`missions[${i}].daily`);
    if (m.status !== 'open' && m.status !== 'done') fail(`missions[${i}].status`);
    if (!(m.doneAt === null || time(m.doneAt))) fail(`missions[${i}].doneAt`);
    return { id: m.id, title: m.title, icon: m.icon, due: m.due, daily: m.daily, status: m.status, doneAt: m.doneAt, lateNotified: m.lateNotified === true };
  });
  if (!Array.isArray(raw.alerts) || raw.alerts.length > MAX_ALERTS) fail('alerts');
  // Missions and alerts draw ids from the same nextId counter, so one set catches repeats across both
  out.alerts = raw.alerts.map((a: unknown, i: number): Alert => {
    if (!isObj(a) || !int(a.id, 1, 1e12) || ids.has(a.id) || a.id >= raw.nextId || !str(a.from, 40) || !str(a.msg, 300) || !time(a.at)) return fail(`alerts[${i}]`);
    ids.add(a.id);
    return { id: a.id, from: a.from, msg: a.msg, at: a.at, read: a.read === true };
  });
  if (!(raw.focusUntil === null || time(raw.focusUntil))) fail('focusUntil');
  out.focusUntil = raw.focusUntil;
  if (!(raw.sleepStart === null || time(raw.sleepStart))) fail('sleepStart');
  out.sleepStart = raw.sleepStart;
  out.burnt = raw.burnt === true;
  if (isObj(raw.warned)) for (const k of STATS) out.warned[k] = raw.warned[k] === true;
  out.seenIntro = raw.seenIntro === true;
  // Saves from before the relationship existed have no rel and keep freshState's
  if (raw.rel !== undefined) out.rel = validateRel(raw.rel, raw.nextId, ids, fail);
  return out;
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function validateRel(r: unknown, nextId: number, ids: Set<number>, fail: (what: string) => never): Relationship {
  if (!isObj(r) || typeof r.on !== 'boolean' || !str(r.name, MAX_NAME) || (r.on && !r.name.trim())) return fail('rel');
  if (!num(r.love, 0, 100)) fail('rel.love');
  if (!(r.doneDay === null || (str(r.doneDay, 10) && DAY_RE.test(r.doneDay)))) fail('rel.doneDay');
  if (!Array.isArray(r.tasks) || r.tasks.length > MAX_TASKS_KEPT) fail('rel.tasks');
  const tasks = (r.tasks as unknown[]).map((t, i): RelTask => {
    if (!isObj(t) || !int(t.id, 1, 1e12) || ids.has(t.id) || t.id >= nextId) return fail(`rel.tasks[${i}].id`);
    ids.add(t.id);
    if (!str(t.title, MAX_TITLE) || !t.title.trim() || !str(t.note, MAX_NOTE)) fail(`rel.tasks[${i}].text`);
    if (t.status !== 'open' && t.status !== 'done') fail(`rel.tasks[${i}].status`);
    if (!(t.doneAt === null || time(t.doneAt))) fail(`rel.tasks[${i}].doneAt`);
    return { id: t.id, title: t.title, note: t.note, status: t.status, doneAt: t.doneAt };
  });
  if (tasks.filter((t) => t.status === 'open').length > MAX_TASKS) fail('rel.tasks');
  return { on: r.on, name: r.name, love: r.love, doneDay: r.doneDay, tasks };
}
