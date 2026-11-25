<!-- The top of the screen: the three vitals and the clock on the left; wanted level, Respect and streak on the right. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import Clock from './Clock.svelte';
  import Counter from './Counter.svelte';
  import Vital from './Vital.svelte';
  import WantedLevel from './WantedLevel.svelte';
</script>

<header class="hud">
  <div class="vitals">
    <Vital stat="health" label="Health" icon="heart" solid notch />
    <Vital stat="energy" label="Energy" icon="zap" solid />
    <Vital stat="focus" label="Focus" icon="eye" />
    <Clock />
  </div>
  <div class="status">
    <WantedLevel />
    <Counter value={game.s.respect.toLocaleString()} icon="award" tone="respect" label="Respect" />
    <Counter value={String(game.streak)} icon="calendar-check" tone="streak" label="day streak" />
  </div>
</header>

<style>
  .hud { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .vitals { display: grid; gap: 7px; width: min(52%, 200px); }
  .status { display: grid; justify-items: end; gap: 6px; }
</style>
