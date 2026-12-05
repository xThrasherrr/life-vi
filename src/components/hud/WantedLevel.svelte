<!-- The wanted level: six stars that light from the right, one badge per reason, a siren flash when it rises. Tap to see why. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { MAX_STARS } from '../../lib/logic';
  import { onRise } from '../../lib/replay';
  import { ui } from '../../lib/ui.svelte';
  import Badge from '../shared/Badge.svelte';
  import Icon from '../shared/Icon.svelte';

  const stars = $derived(Math.min(game.reasons.length, MAX_STARS));
  const siren = onRise('flash');
</script>

<button class="wanted-btn" aria-label="Wanted level {stars} of {MAX_STARS}. View alerts" onclick={() => (ui.sheet = 'alerts')}>
  <span class="stars" {@attach siren(stars)}>
    {#each { length: MAX_STARS }, i}
      <span class="star" class:on={i >= MAX_STARS - stars}><Icon name="star" /></span>
    {/each}
  </span>
  <span class="badges">
    {#each game.reasons.slice(0, MAX_STARS) as reason (reason.key)}<Badge icon={reason.icon} />{/each}
  </span>
</button>

<style>
  .wanted-btn { display: grid; justify-items: end; gap: 6px; background: none; border: 0; padding: 2px; margin: -2px; cursor: pointer; }
  .wanted-btn:hover .star.on { color: #ef3247; }
  .stars { display: flex; gap: 1px; }
  .star { display: inline-flex; color: var(--wanted-off); }
  .star :global(.i) { width: 19px; height: 19px; fill: currentColor; stroke: rgba(255, 255, 255, 0.1); stroke-width: 1.2; }
  .star.on { color: var(--wanted); }
  .star.on :global(.i) { stroke: rgba(0, 0, 0, 0.55); }
  /* .flash is added by the onRise attachment */
  .stars:global(.flash) .star.on { animation: siren 0.5s steps(1) 6; }
  @keyframes siren { 0% { color: var(--wanted); } 50% { color: #4f7dff; } }
  .badges { display: flex; gap: 4px; min-height: 20px; }
  @media (prefers-reduced-motion: reduce) {
    .stars:global(.flash) .star.on { animation: none; }
  }
</style>
