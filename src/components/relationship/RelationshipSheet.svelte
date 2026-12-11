<!-- The relationship page: the love level with its heart and meter, then the task cards, open ones first. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { LOVE, LOVE_LEVELS, MAX_TASKS, loveLevel } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import Bar from '../shared/Bar.svelte';
  import Icon from '../shared/Icon.svelte';
  import Sheet from '../shared/Sheet.svelte';
  import LoveHeart from './LoveHeart.svelte';
  import TaskCard from './TaskCard.svelte';

  const rel = $derived(game.s.rel);
  const level = $derived(loveLevel(rel.love));
  const open = $derived(rel.tasks.filter((t) => t.status === 'open'));
  const done = $derived(rel.tasks.filter((t) => t.status === 'done'));
</script>

<Sheet id="relationship" title={rel.name} closeLabel="Close relationship" onclose={() => ui.closeSheet()} sunset>
  <section class="status {level === 1 ? 'c-focus' : 'c-love'}" aria-labelledby="love-name">
    <LoveHeart {level} />
    <div class="status-text">
      <span class="label">Love level {level}/4</span>
      <h3 class="love-name" id="love-name">{LOVE_LEVELS[level - 1].name}</h3>
      <div class="meter">
        <div class="track"><Bar value={rel.love} label="Love" /></div>
        <span class="score">{Math.round(rel.love)}/100</span>
      </div>
      <span class="rule">Each task done: +{LOVE.task}. A day without one: -{LOVE.idle}.</span>
    </div>
  </section>

  <section aria-labelledby="tasks-head">
    <div class="tasks-head">
      <h3 class="label" id="tasks-head">Tasks</h3>
      <button class="c-btn" disabled={open.length >= MAX_TASKS} onclick={() => ui.openTaskForm(null)}><Icon name="plus" />Add task</button>
    </div>
    {#if rel.tasks.length}
      <ul class="task-list">
        {#each [...open, ...done] as task (task.id)}<TaskCard {task} name={rel.name} />{/each}
      </ul>
    {:else}
      <p class="empty">Nothing planned yet. Add something {rel.name} would appreciate, like a coffee after work or a night out.</p>
    {/if}
  </section>
</Sheet>

<style>
  .status { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 14px; align-items: center; padding: 14px; background: var(--love-card); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35); --bar-h: 6px; --size: 68px; }
  .status-text { display: grid; gap: 4px; }
  .love-name { margin: 0; font-family: var(--font-hud); font-weight: 800; font-size: 28px; line-height: 1; text-transform: uppercase; color: var(--white); }
  .meter { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; margin-top: 4px; }
  /* Ticks where each love level starts */
  .track { position: relative; }
  .track::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, transparent calc(25% - 1px), rgba(0, 0, 0, 0.6) calc(25% - 1px) 25%, transparent 25% calc(50% - 1px), rgba(0, 0, 0, 0.6) calc(50% - 1px) 50%, transparent 50% calc(75% - 1px), rgba(0, 0, 0, 0.6) calc(75% - 1px) 75%, transparent 75%); }
  .score { font-family: var(--font-hud); font-weight: 700; font-size: 15px; font-variant-numeric: tabular-nums; color: var(--white); }
  .rule { font-size: 13px; color: var(--muted); }
  .tasks-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .tasks-head .c-btn { padding: 6px 12px 5px; }
  .task-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .empty { margin: 0; font-size: 14px; color: var(--muted); padding: 10px 12px; background: var(--love-card); }
  .tasks-head .label { color: var(--white); text-shadow: var(--shadow-text); }
</style>
