<!-- The one-time welcome: the logo and three lines on how the game works. Shows until Start is tapped, and again after an erase. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import Icon from '../shared/Icon.svelte';
  import Overlay from '../shared/Overlay.svelte';
</script>

<Overlay labelledby="intro-title">
  <div class="card intro">
    <img class="intro-logo" src="/icons/logo-clear.svg" alt="LIFE VI" width="680" height="300" />
    <h2 class="sr" id="intro-title">Welcome to LIFE VI</h2>
    <ul class="how">
      <li class="c-health"><Icon name="heart" solid /><span>Your bars drain as the day goes on. Log meals, water, walks, focus sessions and sleep to refill them.</span></li>
      <li class="c-wanted"><Icon name="star" solid /><span>Missions with a deadline raise your wanted level when they run late. Finish them to clear it.</span></li>
      <li class="c-energy"><Icon name="shield-check" /><span>Everything stays on this phone. No account, and nothing is uploaded.</span></li>
    </ul>
    <button class="c-btn big" onclick={() => game.finishIntro()}>Start</button>
  </div>
</Overlay>

<style>
  .intro { gap: 18px; }
  .intro-logo { width: min(100%, 340px); height: auto; }
  .how { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; text-align: left; max-width: 36ch; }
  .how li { display: grid; grid-template-columns: 20px 1fr; gap: 10px; align-items: start; }
  .how :global(.i) { color: var(--c); margin-top: 1px; }
</style>
