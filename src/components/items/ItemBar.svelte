<!-- The item bar along the bottom: log a meal, water or a walk, start or stop a focus session, go to sleep, open Alerts. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { game } from '../../lib/game.svelte';
  import type { IconName } from '../../lib/icons';
  import { ITEMS, type ItemKind, type LogKind, type LogResult, type Stat } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import Icon from '../shared/Icon.svelte';
  import ItemSlot, { type Pickup } from './ItemSlot.svelte';

  const LOGS: { kind: ItemKind; name: string; icon: IconName; label: string }[] = [
    { kind: 'meal', name: 'Meal', icon: 'utensils', label: 'Ate a meal, plus 15 Health' },
    { kind: 'water', name: 'Water', icon: 'glass-water', label: 'Drank water, plus 5 Health' },
    { kind: 'walk', name: 'Walk', icon: 'footprints', label: 'Went for a walk, plus 10 Energy' },
  ];
  const STAT_ICON: Record<Stat, IconName> = { health: 'heart', energy: 'zap', focus: 'eye' };
  const STAT_NAME: Record<Stat, string> = { health: 'Health', energy: 'Energy', focus: 'Focus' };

  let pickups = $state<Partial<Record<LogKind, Pickup>>>({});
  let nextPickup = 1;

  const focusUntil = $derived(game.s.focusUntil);
  const focusMins = $derived(focusUntil === null ? 25 : Math.max(1, Math.ceil((focusUntil - game.now) / 60e3)));

  function pickupText(r: LogResult, worked: boolean): string {
    if (r.started) return 'Focus started';
    if (r.stopped) return r.gained > 0 ? `Stopped, +${r.gained} Focus` : 'Focus stopped';
    return worked ? `+${r.gained} ${STAT_NAME[r.stat]}` : `${STAT_NAME[r.stat]} is full`;
  }

  // Game-style feedback for a tap: text rises above the slot and the bar it filled flashes
  function log(kind: LogKind) {
    const r = game.log(kind);
    if (!r) return;
    const worked = Boolean(r.started || r.stopped || r.gained > 0);
    const text = pickupText(r, worked);
    const id = nextPickup++;
    pickups[kind] = { id, text, stat: r.stat, full: !worked };
    setTimeout(() => { if (pickups[kind]?.id === id) delete pickups[kind]; }, 1300);
    if (worked) ui.pulse[r.stat]++;
    ui.say(text);
  }

  // Read out new alerts as they arrive
  let heardUnread: number | null = null;
  $effect(() => {
    const unread = game.unread;
    if (heardUnread !== null && unread > heardUnread) ui.say(`New alert from ${untrack(() => game.s.alerts[0].from)}.`);
    heardUnread = unread;
  });
</script>

<nav class="items" aria-label="Log it">
  {#each LOGS as item (item.kind)}
    {@const { stat, amount } = ITEMS[item.kind]}
    <ItemSlot name={item.name} label={item.label} icon={item.icon} tone={stat} pickup={pickups[item.kind]} onclick={() => log(item.kind)}>
      +{amount}<Icon name={STAT_ICON[stat]} solid />
    </ItemSlot>
  {/each}
  <ItemSlot
    name={focusUntil === null ? 'Focus' : 'Focusing'}
    label={focusUntil === null ? 'Start a 25 minute focus session' : 'Stop the focus session'}
    icon="timer"
    tone="focus"
    running={focusUntil !== null}
    pickup={pickups.focus}
    onclick={() => log('focus')}
  >
    {focusMins}m<Icon name="eye" />
  </ItemSlot>
  <ItemSlot name="Sleep" label="Go to sleep" icon="moon" tone="sleep" onclick={() => game.sleep()}>Rest</ItemSlot>
  <ItemSlot
    name="Alerts"
    label="Alerts, {game.unread} unread"
    icon="bell"
    count={game.unread}
    ring={game.unread}
    separated
    onclick={() => (ui.sheet = 'alerts')}
  >
    {game.unread} new
  </ItemSlot>
</nav>

<style>
  .items { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)) minmax(0, 1fr); gap: 6px; align-items: end; }
  @media (max-width: 360px) {
    .items { gap: 4px; }
  }
</style>
