<!-- The mission wheel: eight slots in a ring holding missions, then the Add tile, then empty spaces, with the selected mission in the middle. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import WheelCenter from './WheelCenter.svelte';
  import WheelTile from './WheelTile.svelte';

  let { hidden }: { hidden: boolean } = $props();

  // Offsets from the centre in px, clockwise from the top; one per slot (MAX_MISSIONS)
  const SLOTS: [number, number][] = [[0, -120], [89, -85], [126, 0], [89, 85], [0, 120], [-89, 85], [-126, 0], [-89, -85]];
  const missions = $derived(game.s.missions);
</script>

<div class="wheel" id="panel-missions" role="tabpanel" aria-labelledby="tab-missions" {hidden}>
  {#each SLOTS as pos, i (i)}
    {#if missions[i]}
      <WheelTile {pos} mission={missions[i]} />
    {:else}
      <WheelTile {pos} add={i === missions.length} />
    {/if}
  {/each}
  <WheelCenter />
</div>

<style>
  .wheel { position: relative; width: 100%; height: 330px; flex: none; }
  .wheel::before {
    content: ""; position: absolute; left: 50%; top: 50%; width: 360px; height: 360px; transform: translate(-50%, -50%); border-radius: 50%;
    background: radial-gradient(circle, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.35) 48%, transparent 70%);
    -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
    -webkit-mask-image: radial-gradient(circle, #000 48%, transparent 70%); mask-image: radial-gradient(circle, #000 48%, transparent 70%);
    pointer-events: none;
  }
  .wheel::after { content: ""; position: absolute; left: 50%; top: 50%; width: 252px; height: 240px; transform: translate(-50%, -50%); border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.08); pointer-events: none; }
  /* The ring is 330px wide; shrink it on screens that leave less room than that */
  @media (max-width: 353px) {
    .wheel { scale: 0.88; }
  }
</style>
