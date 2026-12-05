<!-- One slot in the mission wheel: a mission to select, the dashed Add tile, or an empty placeholder. -->
<script lang="ts">
  import { statusText, tagText } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { isLate, type Mission } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import Icon from '../shared/Icon.svelte';

  interface Props {
    pos: [number, number]; // offset from the wheel's centre in px
    mission?: Mission;
    add?: boolean; // the first free slot, which adds a mission
  }

  let { pos, mission, add = false }: Props = $props();

  function select() {
    if (mission) ui.selectedId = mission.id;
  }
</script>

{#if mission}
  <button
    class="tile"
    class:overdue={isLate(mission, game.now)}
    class:done={mission.status === 'done'}
    style:--dx="{pos[0]}px"
    style:--dy="{pos[1]}px"
    aria-pressed={ui.selected?.id === mission.id}
    aria-label="{mission.title}, {statusText(mission, game.now)}"
    onclick={select}
  >
    <span class="ic"><Icon name={mission.icon} /></span>
    <span class="strip">{tagText(mission, game.now)}</span>
  </button>
{:else if add}
  <button class="tile add" style:--dx="{pos[0]}px" style:--dy="{pos[1]}px" aria-label="Add a mission" onclick={() => ui.openForm(null)}>
    <span class="ic"><Icon name="plus" /></span>
    <span class="strip">Add</span>
  </button>
{:else}
  <div class="tile" style:--dx="{pos[0]}px" style:--dy="{pos[1]}px" aria-hidden="true"></div>
{/if}

<style>
  .tile {
    position: absolute; z-index: 1; left: calc(50% + var(--dx) - 39px); top: calc(50% + var(--dy) - 28px);
    width: 78px; height: 56px; padding: 0; color: var(--white);
    background: rgba(34, 33, 29, 0.86); border: 2px solid rgba(255, 255, 255, 0.05);
    display: grid; grid-template-rows: 1fr 17px;
  }
  div.tile { background: rgba(34, 33, 29, 0.42); border-color: rgba(255, 255, 255, 0.03); }
  button.tile { cursor: pointer; transition: border-color 0.12s, background-color 0.12s, transform 0.15s; }
  button.tile:hover { background: rgba(58, 57, 50, 0.92); border-color: rgba(255, 255, 255, 0.35); }
  button.tile:active { transform: scale(0.97); }
  .tile[aria-pressed="true"] { border-color: var(--white); transform: scale(1.07); z-index: 2; }
  .tile[aria-pressed="true"]:hover { border-color: var(--white); }
  .ic { display: grid; place-items: center; }
  .ic :global(.i) { width: 21px; height: 21px; }
  .strip { background: var(--tile-strip); font-family: var(--font-hud); font-weight: 700; font-size: 12px; line-height: 17px; text-align: center; letter-spacing: 0.03em; text-transform: uppercase; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; }
  .add { background: rgba(34, 33, 29, 0.6); border-style: dashed; border-color: rgba(255, 255, 255, 0.25); }
  .add .ic { color: var(--muted); }
  .overdue { box-shadow: inset 0 12px 14px -8px rgba(232, 60, 90, 0.75); }
  .overdue .strip { color: var(--late); }
  .done { box-shadow: inset 0 -14px 14px -8px rgba(97, 241, 208, 0.7); }
  .done .ic { opacity: 0.55; }
</style>
