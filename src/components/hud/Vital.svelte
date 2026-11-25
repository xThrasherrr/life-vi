<!-- One vital in the HUD (Health, Energy or Focus): icon and bar. It blinks below 25 and flashes when a logged item fills it. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import type { IconName } from '../../lib/icons';
  import type { Stat } from '../../lib/logic';
  import { onRise } from '../../lib/replay';
  import { ui } from '../../lib/ui.svelte';
  import Bar from '../shared/Bar.svelte';
  import Icon from '../shared/Icon.svelte';

  interface Props {
    stat: Stat;
    label: string;
    icon: IconName;
    solid?: boolean;
    notch?: boolean;
  }

  let { stat, label, icon, solid = false, notch = false }: Props = $props();
  const value = $derived(game.s.stats[stat]);
  const gain = onRise('gain');
</script>

<div class="vital c-{stat}" class:low={value < 25} {@attach gain(ui.pulse[stat])}>
  <span class="vital-icon"><Icon name={icon} {solid} /></span>
  <Bar {value} {label} {notch} />
</div>

<style>
  .vital { display: grid; grid-template-columns: 18px 1fr; gap: 7px; align-items: center; }
  .vital-icon { width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; background: rgba(22, 18, 20, 0.9); color: var(--c); }
  .vital-icon :global(.i) { width: 10px; height: 10px; stroke-width: 2.5; }
  .low :global(.fill) { animation: blink 0.9s steps(2, jump-none) infinite; }
  @keyframes blink { 50% { opacity: 0.25; } }
  /* .gain is added by the onRise attachment, so the compiler can't see it in the markup */
  .vital:global(.gain) .vital-icon { animation: icon-pop 0.5s ease-out; }
  .vital:global(.gain) :global(.fill) { animation: bar-flash 0.6s ease-out; }
  @keyframes icon-pop { 35% { transform: scale(1.45); } }
  @keyframes bar-flash { 25% { filter: brightness(1.8); } }
  @media (prefers-reduced-motion: reduce) {
    .low :global(.fill), .vital:global(.gain) .vital-icon { animation: none; }
  }
</style>
