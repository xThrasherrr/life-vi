<!-- The in-game clock under the vitals, with the Settings button beside it and, when it's on, the relationship heart showing the love level. -->
<script lang="ts">
  import { clockText } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { LOVE_LEVELS, loveLevel } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import LoveHeart from '../relationship/LoveHeart.svelte';
  import Icon from '../shared/Icon.svelte';

  const level = $derived(loveLevel(game.s.rel.love));
</script>

<div class="clock-row">
  <span class="clock">{clockText(game.now)}</span>
  <button class="icon-btn" aria-label="Settings" onclick={() => (ui.sheet = 'settings')}><Icon name="settings" /></button>
  {#if game.s.rel.on}
    <button class="icon-btn love" aria-label="{game.s.rel.name}: {LOVE_LEVELS[level - 1].name}" onclick={() => (ui.sheet = 'relationship')}><LoveHeart {level} outline /></button>
  {/if}
</div>

<style>
  .clock-row { display: flex; align-items: center; gap: 4px; margin-top: 2px; }
  .clock { font-family: var(--font-hud); font-weight: 700; font-size: 14px; letter-spacing: 0.03em; text-transform: uppercase; text-shadow: var(--shadow-text); font-variant-numeric: tabular-nums; }
  .icon-btn { width: 32px; height: 32px; margin: -6px 0; display: grid; place-items: center; background: none; border: 0; color: var(--muted); cursor: pointer; }
  .icon-btn:hover { color: var(--white); }
  .icon-btn :global(.i) { width: 16px; height: 16px; filter: drop-shadow(0 1px 0 #000); }
  .love { --size: 20px; margin-left: -8px; transition: transform 0.12s; }
  .love:hover { transform: scale(1.1); }
  @media (prefers-reduced-motion: reduce) {
    .love { transition: none; }
  }
</style>
