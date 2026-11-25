<!-- The in-game clock under the vitals, with the Settings button beside it. -->
<script lang="ts">
  import { clockText } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { ui } from '../../lib/ui.svelte';
  import Icon from '../shared/Icon.svelte';
</script>

<div class="clock-row">
  <span class="clock">{clockText(game.now)}</span>
  <button class="icon-btn" aria-label="Settings" onclick={() => (ui.sheet = 'settings')}><Icon name="settings" /></button>
</div>

<style>
  .clock-row { display: flex; align-items: center; gap: 4px; margin-top: 2px; }
  .clock { font-family: var(--font-hud); font-weight: 700; font-size: 14px; letter-spacing: 0.03em; text-transform: uppercase; text-shadow: var(--shadow-text); font-variant-numeric: tabular-nums; }
  .icon-btn { width: 32px; height: 32px; margin: -6px 0; display: grid; place-items: center; background: none; border: 0; color: var(--muted); cursor: pointer; }
  .icon-btn:hover { color: var(--white); }
  .icon-btn :global(.i) { width: 16px; height: 16px; filter: drop-shadow(0 1px 0 #000); }
</style>
