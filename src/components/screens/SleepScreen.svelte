<!-- Shown while you sleep: when you went down, how long it's been, and Wake up (or cancel a mistaken tap). -->
<script lang="ts">
  import { fmtWhen } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { durationText } from '../../lib/logic';
  import Icon from '../shared/Icon.svelte';
  import Overlay from '../shared/Overlay.svelte';

  const since = $derived(game.s.sleepStart ?? game.now);
</script>

<Overlay labelledby="sleep-title">
  <div class="card">
    <h2 class="big-title" id="sleep-title">Sleeping</h2>
    <p>Respawn point set at {fmtWhen(since, game.now)}. Tap Wake up when you get up.</p>
    <p class="sleep-timer">{durationText(game.now - since)}</p>
    <div class="btn-col">
      <button class="c-btn big" onclick={() => game.wake()}><Icon name="sun" />Wake up</button>
      <button class="ghost" onclick={() => game.cancelSleep()}>Cancel, I'm not sleeping</button>
    </div>
  </div>
</Overlay>

<style>
  .sleep-timer { font-family: var(--font-hud); font-weight: 800; font-size: 32px; color: var(--sleep); font-variant-numeric: tabular-nums; }
</style>
