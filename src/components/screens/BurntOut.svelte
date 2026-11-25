<!-- Energy hit zero: the world goes grey and the only way out is to sleep it off. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import Icon from '../shared/Icon.svelte';
  import Overlay from '../shared/Overlay.svelte';
</script>

<Overlay kind="burnt" role="alertdialog" labelledby="burnt-title" describedby="burnt-text">
  <div class="card">
    <h2 class="burnt-title" id="burnt-title">Burnt out</h2>
    <p id="burnt-text">Your Energy hit zero. You can't keep running on fumes.</p>
    <button class="c-btn big" onclick={() => game.sleep()}><Icon name="moon" />Sleep it off</button>
  </div>
</Overlay>

<style>
  .burnt-title { margin: 0; font-family: var(--font-hud); font-weight: 800; font-size: 64px; line-height: 0.95; text-transform: uppercase; color: var(--wanted); text-shadow: 0 2px 0 #000, 0 0 6px rgba(0, 0, 0, 0.8); }
</style>
