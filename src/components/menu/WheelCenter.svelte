<!-- The middle of the wheel: the selected mission's name, category and status, with Complete and Edit; or a prompt to add one. -->
<script lang="ts">
  import { categoryText, statusText } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { REWARD, isLate } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import Icon from '../shared/Icon.svelte';

  const m = $derived(ui.selected);

  function complete() {
    if (!m) return;
    const r = game.complete(m.id);
    if (!r) return;
    ui.completed = { title: r.mission.title, wasLate: r.wasLate };
    ui.say(`Mission complete: ${r.mission.title}. Plus ${REWARD.respect} Respect.`);
    ui.selectedId = game.s.missions.find((x) => x.status === 'open')?.id ?? r.mission.id;
  }
</script>

<div class="center">
  {#if m}
    <span class="c-title">{m.title}</span>
    <span class="c-cat">{categoryText(m)}</span>
    <span class="c-sub" class:late={isLate(m, game.now)} class:done={m.status === 'done'}>{statusText(m, game.now)}</span>
    <div class="c-actions">
      <button class="c-btn" disabled={m.status === 'done'} onclick={complete}>{m.status === 'done' ? 'Done' : 'Complete'}</button>
      <button class="c-btn c-icon" aria-label="Edit mission" onclick={() => ui.openForm(m)}><Icon name="pencil" /></button>
    </div>
  {:else}
    <span class="c-title">No missions</span>
    <span class="c-cat">Add your first one</span>
    <span class="c-sub"></span>
    <div class="c-actions">
      <button class="c-btn" onclick={() => ui.openForm(null)}>Add mission</button>
    </div>
  {/if}
</div>

<style>
  .center { position: absolute; z-index: 1; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 136px; display: grid; justify-items: center; gap: 2px; text-align: center; }
  .c-title { font-family: var(--font-hud); font-weight: 800; font-size: 21px; line-height: 1.05; text-transform: uppercase; text-shadow: var(--shadow-text); text-wrap: balance; overflow-wrap: anywhere; }
  .c-cat { font-family: var(--font-hud); font-weight: 600; font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); text-shadow: var(--shadow-text); }
  .c-sub { font-family: var(--font-hud); font-weight: 700; font-size: 15px; text-transform: uppercase; color: var(--muted); text-shadow: var(--shadow-text); margin-top: 2px; }
  .c-sub.late { color: var(--late); }
  .c-sub.done { color: var(--energy); }
  .c-actions { display: flex; gap: 4px; margin-top: 7px; }
</style>
