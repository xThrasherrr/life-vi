<!-- One relationship task card: its title, who'll appreciate it, the description, a box to tick it done, and edit. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { LOVE, type RelTask } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import Icon from '../shared/Icon.svelte';

  let { task, name }: { task: RelTask; name: string } = $props();
  const done = $derived(task.status === 'done');

  function complete() {
    if (game.completeTask(task.id)) ui.say(`Done: ${task.title}. Plus ${LOVE.task} love and ${LOVE.respect} Respect.`);
  }
</script>

<li class="card-task" class:done>
  {#if done}
    <span class="box ticked"><Icon name="check" /></span>
  {:else}
    <button class="box" aria-label="Mark {task.title} done" onclick={complete}></button>
  {/if}
  <div class="body">
    <h4 class="t-title">{task.title}</h4>
    <span class="t-who c-love">
      {#if done}{name} appreciated this{:else}<span class="plus">+</span><Icon name="heart" solid />{name} will appreciate this{/if}
    </span>
    {#if task.note}<p class="t-note">{task.note}</p>{/if}
  </div>
  {#if !done}<button class="edit" aria-label="Edit {task.title}" onclick={() => ui.openTaskForm(task.id)}><Icon name="pencil" /></button>{/if}
</li>

<style>
  .card-task {
    display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 12px; align-items: start;
    padding: 12px 8px 13px 12px; background: var(--love-card); border-top: 3px solid var(--love);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  }
  .body { display: grid; gap: 4px; min-width: 0; }
  .t-title { margin: 0; font-family: var(--font-hud); font-weight: 800; font-size: 22px; line-height: 1.05; text-transform: uppercase; overflow-wrap: anywhere; }
  .t-who { font-size: 15px; color: var(--white); }
  .t-who :global(.i) { width: 15px; height: 15px; margin: 0 5px 0 1px; vertical-align: -2px; color: var(--c); }
  .plus { color: var(--c); font-weight: 700; }
  .card-task .t-note { margin: 2px 0 0; color: var(--muted); font-size: 14px; overflow-wrap: anywhere; }
  /* The tick box: 28px drawn, 40px to tap */
  .box { width: 28px; height: 28px; margin-top: 0; padding: 0; display: grid; place-items: center; background: transparent; border: 2px solid var(--love); position: relative; }
  button.box { cursor: pointer; transition: background-color 0.12s; }
  button.box::before { content: ""; position: absolute; inset: -7px; }
  button.box:hover { background: var(--love-dim); }
  button.box:active { transform: scale(0.94); }
  .ticked { background: var(--love); color: var(--ink); }
  .ticked :global(.i) { width: 18px; height: 18px; stroke-width: 3; }
  .edit { width: 36px; height: 36px; margin: -6px 0 0; display: grid; place-items: center; background: none; border: 0; color: var(--muted); cursor: pointer; }
  .edit:hover { color: var(--white); }
  .edit :global(.i) { width: 16px; height: 16px; }
  .done { border-top-color: var(--love-dim); background: var(--love-card-done); }
  .done .t-title { color: var(--muted); text-decoration: line-through; text-decoration-thickness: 2px; }
  @media (prefers-reduced-motion: reduce) {
    button.box { transition: none; }
  }
</style>
