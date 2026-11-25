<!-- The game world behind the HUD: a dark city backdrop, a sky tint that follows the real time of day, and a vignette. -->
<script lang="ts">
  import { game } from '../lib/game.svelte';
  import { skyAt, tintOpacity } from '../lib/sky';

  const sky = $derived(skyAt(game.now));
</script>

<div class="world" aria-hidden="true"></div>
<div
  class="tint"
  aria-hidden="true"
  style:--sky1={sky[0]}
  style:--sky2={sky[1]}
  style:--sky3={sky[2]}
  style:--tint-o={tintOpacity(game.now)}
></div>
<div class="vignette" aria-hidden="true"></div>

<style>
  /* .world and .vignette live in app.css because the 404 page uses them too */
  .tint { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: linear-gradient(var(--sky1), var(--sky2) 60%, var(--sky3)); opacity: var(--tint-o, 0.15); }
  :global(.screen.wasted) .tint { filter: grayscale(1) brightness(0.55); }
</style>
