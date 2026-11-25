<!-- A big HUD number with its icon, used for Respect and the streak. -->
<script lang="ts">
  import type { IconName } from '../../lib/icons';
  import Icon from '../shared/Icon.svelte';

  interface Props {
    value: string;
    icon: IconName;
    tone: 'respect' | 'streak';
    label: string; // read after the number by screen readers
  }

  let { value, icon, tone, label }: Props = $props();
</script>

<span class="counter c-{tone}"><span>{value}</span><Icon name={icon} /><span class="sr">{label}</span></span>

<style>
  .counter { display: flex; align-items: center; gap: 6px; font-family: var(--font-hud); font-weight: 800; font-size: 21px; line-height: 1; text-shadow: var(--shadow-text); font-variant-numeric: tabular-nums; }
  .counter :global(.i) { width: 16px; height: 16px; stroke-width: 2.6; color: var(--c); filter: drop-shadow(0 1px 0 #000); }
</style>
