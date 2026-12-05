<!-- The full-screen "Mission complete" card with its rewards. Closes on any tap, on Escape, or by itself after 5 seconds. -->
<script lang="ts">
  import { REWARD } from '../../lib/logic';
  import { ui, type Completed } from '../../lib/ui.svelte';
  import Icon from '../shared/Icon.svelte';
  import Overlay from '../shared/Overlay.svelte';

  let { completed }: { completed: Completed } = $props();

  const close = () => (ui.completed = null);

  $effect(() => {
    const timer = setTimeout(close, 5000);
    return () => clearTimeout(timer);
  });
</script>

<Overlay kind="complete" labelledby="complete-title" onclick={close}>
  <div class="card">
    <h2 class="complete-title" id="complete-title">Mission complete</h2>
    <div class="complete-name">{completed.title}</div>
    <div class="complete-rule"></div>
    <ul class="rewards">
      <li class="c-respect"><Icon name="award" />+{REWARD.respect} Respect</li>
      <li class="c-white"><Icon name="trending-up" />+{REWARD.discipline} Discipline</li>
      {#if completed.wasLate}<li class="c-wanted"><Icon name="star" solid />Wanted level down</li>{/if}
    </ul>
    <button class="c-btn" onclick={close}>Continue</button>
    <span class="tap-hint">Tap anywhere to close</span>
  </div>
</Overlay>

<style>
  .complete-title { margin: 0; font-family: var(--font-hud); font-weight: 800; font-size: 50px; line-height: 0.95; text-transform: uppercase; text-shadow: var(--shadow-text); animation: title-in 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  @keyframes title-in { from { opacity: 0; transform: scale(1.18); } }
  .complete-name { font-family: var(--font-hud); font-weight: 700; font-size: 19px; text-transform: uppercase; color: var(--muted); overflow-wrap: anywhere; }
  .complete-rule { width: 80%; height: 3px; background: linear-gradient(90deg, var(--white) 0 90%, var(--tab-edge) 90%); transform-origin: left; animation: rule-in 0.45s 0.12s ease-out both; }
  @keyframes rule-in { from { transform: scaleX(0); } }
  .rewards { list-style: none; margin: 4px 0 8px; padding: 0; display: grid; gap: 7px; }
  .rewards li { display: flex; gap: 8px; align-items: center; justify-content: center; font-family: var(--font-hud); font-weight: 800; font-size: 19px; text-transform: uppercase; text-shadow: var(--shadow-text); }
  .rewards :global(.i) { width: 18px; height: 18px; color: var(--c); }
  .tap-hint { font-size: 13px; color: var(--muted); }
  @media (prefers-reduced-motion: reduce) {
    .complete-title, .complete-rule { animation: none; }
  }
</style>
