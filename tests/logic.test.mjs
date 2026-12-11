// Tests for LIFE VI's game rules (src/lib/logic.ts). Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/lib/logic.ts';

const T0 = new Date(2026, 10, 24, 9, 0).getTime(); // Tue 24 Nov 2026, 9:00 AM local
const min = (n) => n * 60e3;
const hrs = (n) => n * L.HOUR;
const fresh = () => { const s = L.freshState(T0); s.seenIntro = true; return s; };
const mission = (over = {}) => ({ title: 'Do the laundry', icon: 'shirt', due: null, daily: false, ...over });

test('bars drain while awake', () => {
  const s = fresh();
  L.tick(s, T0 + hrs(2));
  assert.equal(s.stats.energy, 60);
  assert.equal(s.stats.health, 66);
  assert.equal(s.stats.focus, 58);
});

test('a focus session holds focus, then pays out', () => {
  const s = fresh();
  L.logItem(s, 'focus', T0);
  L.tick(s, T0 + min(30));
  assert.equal(s.focusUntil, null);
  assert.equal(s.stats.focus, 70 + 20 - 0.5); // drains only for the 5 minutes after the session
  assert.equal(s.alerts[0].from, 'Your Brain');
});

test('items refill their stat and walks grow stamina', () => {
  const s = fresh();
  L.logItem(s, 'meal', T0);
  L.logItem(s, 'walk', T0);
  assert.equal(s.stats.health, 85);
  assert.equal(s.stats.energy, 80);
  assert.equal(s.skills.stamina.xp, 10);
});

test('a tap reports what it added, including nothing when the bar is full', () => {
  const s = fresh();
  assert.deepEqual(L.logItem(s, 'meal', T0), { stat: 'health', gained: 15, started: false });
  s.stats.energy = 95;
  assert.equal(L.logItem(s, 'walk', T0).gained, 5);
  assert.equal(L.logItem(s, 'walk', T0).gained, 0);
  assert.equal(L.logItem(s, 'focus', T0).started, true);
});

test('tapping focus again stops the session and pays for the time spent', () => {
  const s = fresh();
  L.logItem(s, 'focus', T0);
  L.tick(s, T0 + min(10));
  const r = L.logItem(s, 'focus', T0 + min(10));
  assert.deepEqual(r, { stat: 'focus', gained: 8, stopped: true });
  assert.equal(s.focusUntil, null);
  assert.equal(s.skills.discipline.xp, 0); // the bonus is for full sessions
  L.tick(s, T0 + min(20));
  assert.equal(s.stats.focus, 78 - 1); // drains again once stopped
  assert.equal(L.logItem(s, 'focus', T0 + min(20)).started, true); // and can start again
});

test('sleeping pauses drain and refills on wake', () => {
  const s = fresh();
  s.stats.energy = 30;
  L.startSleep(s, T0);
  L.tick(s, T0 + hrs(4));
  assert.equal(s.stats.energy, 30);
  L.wake(s, T0 + hrs(8));
  assert.equal(s.stats.energy, 100);
  assert.equal(s.stats.health, 70 + 24);
  assert.equal(s.skills.sleep.xp, 25);
  assert.equal(s.sleepStart, null);
});

test('a long gap is offered as sleep instead of draining', () => {
  const s = fresh();
  assert.equal(L.pendingGap(s, T0 + hrs(3)), null);
  const gap = L.pendingGap(s, T0 + hrs(7));
  assert.deepEqual(gap, { from: T0, to: T0 + hrs(7) });
  L.acceptGapAsSleep(s, gap);
  assert.equal(s.stats.energy, 100);
  assert.equal(s.last, T0 + hrs(7));
});

test('energy at zero burns you out until you sleep', () => {
  const s = fresh();
  L.tick(s, T0 + hrs(15));
  assert.equal(s.stats.energy, 0);
  assert.equal(s.burnt, true);
  L.startSleep(s, T0 + hrs(15));
  L.wake(s, T0 + hrs(16));
  assert.equal(s.burnt, false);
});

test('the device clock going backwards never refills bars', () => {
  const s = fresh();
  L.tick(s, T0 + hrs(1));
  const before = { ...s.stats };
  L.tick(s, T0);
  assert.deepEqual(s.stats, before);
});

test('a late mission raises the wanted level and alerts once', () => {
  const s = fresh();
  L.addMission(s, mission({ due: T0 + hrs(1) }), T0);
  assert.equal(L.wantedReasons(s, T0).length, 0);
  L.tick(s, T0 + hrs(2));
  L.tick(s, T0 + hrs(3));
  assert.equal(L.wantedReasons(s, T0 + hrs(3)).length, 1);
  assert.equal(s.alerts.filter((a) => a.from === 'Dispatch').length, 1);
  const r = L.completeMission(s, s.missions[0].id, T0 + hrs(3));
  assert.equal(r.wasLate, true);
  assert.equal(L.wantedReasons(s, T0 + hrs(3)).length, 0);
  assert.equal(s.respect, 50);
});

test('being up past midnight adds a star', () => {
  const s = fresh();
  const lateNight = new Date(2026, 10, 25, 1, 30).getTime();
  assert.equal(L.wantedReasons(s, lateNight).length, 1);
  L.startSleep(s, lateNight);
  assert.equal(L.wantedReasons(s, lateNight).length, 0);
});

test('a new day reopens dailies, reports misses and clears finished one-offs', () => {
  const s = fresh();
  const gym = L.addMission(s, mission({ title: 'Gym', icon: 'dumbbell', due: new Date(2026, 10, 24, 18, 0).getTime(), daily: true }), T0);
  const read = L.addMission(s, mission({ title: 'Read', icon: 'book-open', due: new Date(2026, 10, 24, 21, 0).getTime(), daily: true }), T0);
  const once = L.addMission(s, mission(), T0);
  L.completeMission(s, gym.id, T0 + hrs(1));
  L.completeMission(s, once.id, T0 + hrs(1));
  const nextMorning = new Date(2026, 10, 25, 8, 0).getTime();
  L.tick(s, nextMorning);
  assert.equal(s.missions.length, 2);
  const g = s.missions.find((m) => m.id === gym.id), r = s.missions.find((m) => m.id === read.id);
  assert.equal(g.status, 'open');
  assert.equal(g.due, new Date(2026, 10, 25, 18, 0).getTime());
  assert.equal(r.due, new Date(2026, 10, 25, 21, 0).getTime());
  assert.ok(s.alerts.some((a) => a.msg === 'You missed Read yesterday.'));
});

test('every wanted reason is listed, even past the six stars', () => {
  const s = fresh();
  for (let i = 0; i < 7; i++) L.addMission(s, mission({ due: T0 + hrs(1) }), T0);
  const lateNight = new Date(2026, 10, 25, 1, 30).getTime();
  assert.equal(L.wantedReasons(s, lateNight).length, 8);
});

test('editing a late daily without changing its time keeps it late', () => {
  const s = fresh();
  const gym = L.addMission(s, mission({ title: 'Gym', due: new Date(2026, 10, 24, 9, 30).getTime(), daily: true }), T0);
  const late = T0 + hrs(1);
  L.editMission(s, gym.id, mission({ title: 'Gym!', due: gym.due, daily: true }), late);
  assert.equal(L.wantedReasons(s, late).length, 1);
  L.editMission(s, gym.id, mission({ title: 'Gym!', due: new Date(2026, 10, 24, 18, 0).getTime(), daily: true }), late);
  assert.equal(gym.due, new Date(2026, 10, 24, 18, 0).getTime()); // a new time still moves it
});

test('a daily mission whose time already passed today starts tomorrow', () => {
  const s = fresh();
  const m = L.addMission(s, mission({ due: new Date(2026, 10, 24, 7, 0).getTime(), daily: true }), T0);
  assert.equal(m.due, new Date(2026, 10, 25, 7, 0).getTime());
});

test('the streak counts consecutive days with a finished mission', () => {
  const s = fresh();
  L.addMission(s, mission(), T0);
  L.completeMission(s, s.missions[0].id, T0);
  const tomorrow = T0 + L.DAY;
  L.addMission(s, mission({ title: 'Call Mom back', icon: 'phone' }), tomorrow);
  L.completeMission(s, s.missions.at(-1).id, tomorrow);
  assert.equal(L.streakCount(s, tomorrow), 2);
  assert.equal(L.streakCount(s, T0 + 3 * L.DAY), 0);
});

test('mission input is checked', () => {
  const s = fresh();
  assert.throws(() => L.addMission(s, mission({ title: '   ' }), T0), /name/);
  assert.throws(() => L.addMission(s, mission({ title: 'x'.repeat(41) }), T0), /40/);
  assert.throws(() => L.addMission(s, mission({ icon: 'skull' }), T0), /icon/);
  assert.throws(() => L.addMission(s, mission({ daily: true }), T0), /time/);
  assert.throws(() => L.addMission(s, mission({ due: NaN }), T0), /valid date/);
  for (let i = 0; i < L.MAX_MISSIONS; i++) L.addMission(s, mission(), T0);
  assert.throws(() => L.addMission(s, mission(), T0), /8 missions/);
});

test('saved data round-trips and tampered data is rejected', () => {
  const s = fresh();
  L.addMission(s, mission({ due: T0 + hrs(2) }), T0);
  L.tick(s, T0 + hrs(3));
  const back = L.validateState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back, s);

  const bad = (edit) => { const c = JSON.parse(JSON.stringify(s)); edit(c); return () => L.validateState(c); };
  assert.throws(bad((c) => { c.v = 2; }));
  assert.throws(bad((c) => { c.stats.health = 1e9; }));
  assert.throws(bad((c) => { c.missions[0].title = 'x'.repeat(500); }));
  assert.throws(bad((c) => { c.missions[0].icon = '<img src=x onerror=alert(1)>'; }));
  assert.throws(bad((c) => { c.missions.push(...Array(9).fill(c.missions[0])); }));
  assert.throws(bad((c) => { c.alerts = 'nope'; }));
  assert.throws(bad((c) => { c.alerts.push({ ...c.alerts[0] }); })); // repeated id
  assert.throws(bad((c) => { c.alerts[0].id = c.nextId; }));
  assert.throws(() => L.validateState(null));

  const extra = JSON.parse(JSON.stringify(s));
  extra.isAdmin = true;
  extra.missions[0].script = 'x';
  const clean = L.validateState(extra);
  assert.equal('isAdmin' in clean, false);
  assert.equal('script' in clean.missions[0], false);
  const proto = L.validateState(JSON.parse(JSON.stringify(s).replace('{"v":1', '{"__proto__":{"polluted":true},"v":1')));
  assert.equal(proto.polluted, undefined);
  assert.equal({}.polluted, undefined);
});

// ---- Relationship ----

const dating = (name = 'Lucia') => { const s = fresh(); L.setRelationship(s, true, name); return s; };
const task = (over = {}) => ({ title: 'Get Lucia a coffee', note: 'After work, oat milk', ...over });

test('turning the relationship on needs a name and starts at 50', () => {
  const s = fresh();
  assert.equal(s.rel.on, false);
  assert.throws(() => L.setRelationship(s, true, '   '), /name/);
  assert.throws(() => L.setRelationship(s, true, 'x'.repeat(21)), /20/);
  L.setRelationship(s, true, '  Lucia  ');
  assert.equal(s.rel.on, true);
  assert.equal(s.rel.name, 'Lucia');
  assert.equal(s.rel.love, 50);
  assert.equal(L.loveLevel(s.rel.love), 3);
});

test('turning it off keeps the name, tasks and rating', () => {
  const s = dating();
  L.addTask(s, task());
  s.rel.love = 80;
  L.setRelationship(s, false);
  assert.deepEqual([s.rel.on, s.rel.name, s.rel.tasks.length, s.rel.love], [false, 'Lucia', 1, 80]);
  L.setRelationship(s, true, 'Lucia');
  assert.equal(s.rel.love, 80);
});

test('love levels fall on 25, 50 and 75', () => {
  assert.deepEqual([0, 24, 25, 49, 50, 74, 75, 100].map(L.loveLevel), [1, 1, 2, 2, 3, 3, 4, 4]);
});

test('finishing a task adds love and respect and counts toward the streak', () => {
  const s = dating();
  const t = L.addTask(s, task());
  assert.equal(L.completeTask(s, t.id, T0), t);
  assert.equal(s.rel.love, 60);
  assert.equal(s.respect, 25);
  assert.equal(L.streakCount(s, T0), 1);
  assert.equal(t.status, 'done');
  assert.equal(L.completeTask(s, t.id, T0), null); // only once
  assert.equal(s.rel.love, 60);
  s.rel.love = 95;
  L.completeTask(s, L.addTask(s, task()).id, T0);
  assert.equal(s.rel.love, 100);
});

test('task input is checked and open tasks are capped at 12', () => {
  const s = dating();
  assert.throws(() => L.addTask(s, task({ title: ' ' })), /name/);
  assert.throws(() => L.addTask(s, task({ title: 'x'.repeat(41) })), /40/);
  assert.throws(() => L.addTask(s, task({ note: 'x'.repeat(141) })), /140/);
  assert.equal(L.addTask(s, task({ note: '  ' })).note, '');
  for (let i = 1; i < L.MAX_TASKS; i++) L.addTask(s, task());
  assert.throws(() => L.addTask(s, task()), /12 tasks/);
  L.completeTask(s, s.rel.tasks[0].id, T0);
  assert.doesNotThrow(() => L.addTask(s, task())); // a finished one frees a place
});

test('tasks can be edited and deleted', () => {
  const s = dating();
  const t = L.addTask(s, task());
  L.editTask(s, t.id, task({ title: 'Flowers', note: '' }));
  assert.deepEqual([t.title, t.note], ['Flowers', '']);
  assert.throws(() => L.editTask(s, 999, task()), /no longer/);
  L.deleteTask(s, t.id);
  assert.equal(s.rel.tasks.length, 0);
});

test('a day with no task finished drains 5 love; a day with one does not', () => {
  const s = dating();
  L.tick(s, T0 + hrs(24)); // Tuesday had no task
  assert.equal(s.rel.love, 45);
  L.completeTask(s, L.addTask(s, task()).id, T0 + hrs(24));
  assert.equal(s.rel.love, 55);
  L.tick(s, T0 + hrs(48)); // Wednesday had one
  assert.equal(s.rel.love, 55);
  L.tick(s, T0 + hrs(24 * 5)); // Thursday, Friday and Saturday had none
  assert.equal(s.rel.love, 40);
});

test('finished tasks clear the next day and open ones stay', () => {
  const s = dating();
  const done = L.addTask(s, task());
  const open = L.addTask(s, task());
  L.completeTask(s, done.id, T0);
  L.tick(s, T0 + hrs(24));
  assert.deepEqual(s.rel.tasks.map((t) => t.id), [open.id]);
});

test('no drain while the relationship is off', () => {
  const s = dating();
  L.setRelationship(s, false);
  L.tick(s, T0 + hrs(24 * 3));
  assert.equal(s.rel.love, 50);
});

test('dropping a love level sends one message from the partner', () => {
  const s = dating();
  s.rel.love = 52;
  L.tick(s, T0 + hrs(24));
  assert.equal(s.rel.love, 47);
  const msgs = s.alerts.filter((a) => a.from === 'Lucia');
  assert.equal(msgs.length, 1);
  L.tick(s, T0 + hrs(48));
  assert.equal(s.alerts.filter((a) => a.from === 'Lucia').length, 1); // same level, no new message
});

test('relationship data round-trips, old saves load, and tampering is rejected', () => {
  const s = dating();
  L.completeTask(s, L.addTask(s, task()).id, T0);
  L.addTask(s, task());
  assert.deepEqual(L.validateState(JSON.parse(JSON.stringify(s))), s);

  const old = JSON.parse(JSON.stringify(fresh()));
  delete old.rel;
  assert.deepEqual(L.validateState(old).rel, L.freshState(0).rel);

  const bad = (edit) => { const c = JSON.parse(JSON.stringify(s)); edit(c); return () => L.validateState(c); };
  assert.throws(bad((c) => { c.rel.love = 101; }));
  assert.throws(bad((c) => { c.rel.name = 'x'.repeat(21); }));
  assert.throws(bad((c) => { c.rel.on = true; c.rel.name = ''; }));
  assert.throws(bad((c) => { c.rel.tasks[0].note = 'x'.repeat(141); }));
  assert.throws(bad((c) => { c.rel.tasks[1].id = c.rel.tasks[0].id; }));
  assert.throws(bad((c) => { c.rel.tasks.push(...Array(30).fill(c.rel.tasks[1]).map((t, i) => ({ ...t, id: c.nextId + i }))); }));
  assert.throws(bad((c) => { c.rel.tasks = {}; }));
});

test('a rollover without drain (restoring a backup) clears old tasks but keeps love', () => {
  const s = dating();
  L.completeTask(s, L.addTask(s, task()).id, T0);
  const love = s.rel.love;
  L.rollover(s, T0 + hrs(24 * 10), false);
  assert.equal(s.rel.love, love);
  assert.equal(s.rel.tasks.length, 0);
  assert.equal(s.alerts.filter((a) => a.from === 'Lucia').length, 0);
});
