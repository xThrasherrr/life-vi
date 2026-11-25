<!-- One square in the item bar: icon, a small amount line, the name under it, and the text that rises when a tap does something. -->
<script lang="ts" module>
  import type { Stat } from '../../lib/logic';

  // What a tap did, shown above the slot for a moment; a new id restarts the animation
  export interface Pickup { id: number; text: string; stat: Stat; full: boolean }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { IconName } from '../../lib/icons';
  import { onRise } from '../../lib/replay';
  import Icon from '../shared/Icon.svelte';

  interface Props {
    name: string;
    label: string; // what a screen reader says for the button
    icon: IconName;
    tone?: Stat | 'sleep';
    running?: boolean; // a focus session in progress
    count?: number; // red badge in the corner, hidden at 0
    ring?: number; // shakes the icon each time this goes up
    separated?: boolean; // a little extra space before it (Alerts)
    pickup?: Pickup | null;
    onclick: () => void;
    children: Snippet; // the amount line under the icon
  }

  let { name, label, icon, tone, running = false, count = 0, ring = 0, separated = false, pickup = null, onclick, children }: Props = $props();
  const shake = onRise('ring');
</script>

<div class="item" class:separated>
  <button class="slot {tone ? `c-${tone}` : ''}" class:running aria-label={label} {onclick} {@attach shake(ring)}>
    <Icon name={icon} />
    <span class="qty">{@render children()}</span>
    {#if count > 0}<span class="count">{count}</span>{/if}
  </button>
  <span class="item-name">{name}</span>
  {#if pickup}
    {#key pickup.id}
      <span class="pickup c-{pickup.stat}" class:full={pickup.full} aria-hidden="true">{pickup.text}</span>
    {/key}
  {/if}
</div>

<style>
  .item { position: relative; display: grid; gap: 5px; justify-items: center; min-width: 0; }
  .separated { margin-left: 4px; }
  .slot {
    position: relative; width: 100%; max-width: 64px; aspect-ratio: 1; background: var(--tile); border: 2px solid transparent; color: var(--white);
    display: grid; grid-template-rows: 1fr auto; justify-items: center; align-items: center; padding: 5px 0 4px; cursor: pointer;
    transition: border-color 0.12s, background-color 0.12s, transform 0.1s;
  }
  .slot:hover { background: rgba(58, 57, 50, 0.85); border-color: rgba(255, 255, 255, 0.35); }
  .slot:active { transform: scale(0.96); }
  .slot > :global(.i) { width: 21px; height: 21px; color: var(--c, var(--white)); }
  .qty { display: flex; align-items: center; gap: 2px; font-family: var(--font-hud); font-weight: 700; font-size: 14px; line-height: 1; font-variant-numeric: tabular-nums; text-transform: uppercase; white-space: nowrap; }
  .qty :global(.i) { width: 11px; height: 11px; color: var(--c); stroke-width: 2.2; }
  .running { border-color: var(--white); box-shadow: inset 0 -14px 14px -8px rgba(166, 135, 249, 0.75); }
  .running .qty { color: var(--focus); }
  .running + .item-name { color: var(--focus); }
  .item-name { font-family: var(--font-hud); font-weight: 700; font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; text-shadow: var(--shadow-text); }
  .count {
    position: absolute; top: -7px; right: -7px; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 10px;
    background: var(--wanted); color: #fff; font-family: var(--font-hud); font-weight: 800; font-size: 13px; line-height: 20px; text-align: center;
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.6);
  }
  /* .ring is added by the onRise attachment */
  .slot:global(.ring) > :global(.i) { animation: ring 0.7s ease; }
  @keyframes ring { 15% { transform: rotate(16deg); } 35% { transform: rotate(-14deg); } 55% { transform: rotate(9deg); } 75% { transform: rotate(-5deg); } }

  .pickup {
    position: absolute; bottom: calc(100% + 4px); left: 50%; z-index: 3; pointer-events: none; white-space: nowrap;
    font-family: var(--font-hud); font-weight: 800; font-size: 15px; letter-spacing: 0.03em; text-transform: uppercase;
    color: var(--c); text-shadow: var(--shadow-text);
    animation: pickup 1.2s ease-out forwards;
  }
  .pickup.full { color: var(--muted); }
  .item:first-child .pickup { left: 0; animation-name: pickup-left; } /* keep the leftmost one on screen */
  @keyframes pickup {
    0% { opacity: 0; transform: translate(-50%, 8px); }
    15% { opacity: 1; transform: translate(-50%, 0); }
    70% { opacity: 1; transform: translate(-50%, -14px); }
    100% { opacity: 0; transform: translate(-50%, -24px); }
  }
  @keyframes pickup-left {
    0% { opacity: 0; transform: translate(0, 8px); }
    15% { opacity: 1; transform: translate(0, 0); }
    70% { opacity: 1; transform: translate(0, -14px); }
    100% { opacity: 0; transform: translate(0, -24px); }
  }

  @media (max-width: 360px) {
    .qty { font-size: 13px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .slot:global(.ring) > :global(.i) { animation: none; }
    .pickup, .item:first-child .pickup { animation-name: pickup-fade; }
    @keyframes pickup-fade { 0% { opacity: 0; } 15% { opacity: 1; } 75% { opacity: 1; } 100% { opacity: 0; } }
  }
</style>
