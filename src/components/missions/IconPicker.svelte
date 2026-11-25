<!-- The grid of mission icons in the form, each labelled with its category. One is always picked. -->
<script lang="ts">
  import { ICONS, type MissionIcon } from '../../lib/logic';
  import Icon from '../shared/Icon.svelte';

  let { value = $bindable() }: { value: string } = $props();
  const names = Object.keys(ICONS) as MissionIcon[];
</script>

<div class="icon-grid">
  {#each names as name (name)}
    <label class="icon-opt">
      <input type="radio" name="icon" value={name} aria-label={ICONS[name]} bind:group={value} />
      <Icon {name} />
      <span>{ICONS[name]}</span>
    </label>
  {/each}
</div>

<style>
  .icon-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .icon-opt { position: relative; display: grid; justify-items: center; gap: 4px; padding: 10px 4px 8px; background: var(--tile); border: 2px solid transparent; cursor: pointer; }
  .icon-opt input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .icon-opt :global(.i) { width: 20px; height: 20px; }
  .icon-opt span { font-family: var(--font-hud); font-weight: 700; font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; color: var(--muted); }
  .icon-opt:hover { border-color: rgba(255, 255, 255, 0.3); }
  .icon-opt:has(input:checked) { border-color: var(--white); }
  .icon-opt:has(input:checked) span { color: var(--white); }
  .icon-opt:has(input:focus-visible) { outline: 2px solid var(--white); outline-offset: 2px; }
</style>
