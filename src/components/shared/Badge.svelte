<!-- A small red circle with an icon: one per reason you're wanted, under the stars and in the Alerts list. -->
<script lang="ts">
  import type { IconName } from '../../lib/icons';
  import Icon from './Icon.svelte';

  let { icon }: { icon: IconName } = $props();
</script>

<span class="badge"><Icon name={icon} /></span>

<style>
  .badge { width: 20px; height: 20px; border-radius: 50%; background: var(--badge); color: #f6dfe1; display: grid; place-items: center; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5); flex: none; }
  .badge :global(.i) { width: 11px; height: 11px; stroke-width: 2.5; }
</style>
