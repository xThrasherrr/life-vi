<!-- The love-level heart: broken outline, cracked, whole, or whole in flames, from level 1 to 4. Size comes from --size; outline draws every level as a stroke, for the HUD. -->
<script lang="ts">
  import Icon from '../shared/Icon.svelte';

  let { level, outline = false }: { level: number; outline?: boolean } = $props();
</script>

<span class="heart lv{level}" class:outline aria-hidden="true">
  {#if level === 4}<span class="flame"><Icon name="flame" solid={!outline} /></span>{/if}
  <span class="core"><Icon name={level <= 2 ? 'heart-crack' : 'heart'} solid={!outline && level >= 2} /></span>
</span>

<style>
  .heart { position: relative; display: grid; place-items: center; width: var(--size, 64px); height: var(--size, 64px); }
  .heart > span { grid-area: 1 / 1; display: grid; place-items: center; }
  .core :global(.i) { width: calc(var(--size, 64px) * 0.78); height: calc(var(--size, 64px) * 0.78); stroke-width: 1.75; filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.7)); }
  .lv1 .core { color: var(--focus); }
  .lv2 .core, .lv3 .core, .lv4 .core { color: var(--love); }
  .lv2 .core :global(.i) { stroke: var(--love-dim); stroke-width: 2; }
  .lv3 .core :global(.i), .lv4 .core :global(.i) { stroke: var(--love-hi); stroke-width: 1.25; }
  .lv4 .core { translate: 0 12%; scale: 0.8; }
  .flame { color: var(--flame); }
  /* The HUD's version: strokes only, in the love colour, so it never reads as the solid Health heart */
  .outline .core, .outline .flame { color: var(--love); }
  .outline .core :global(.i), .outline .flame :global(.i) { stroke: currentColor; stroke-width: 2; }
  .flame :global(.i) { width: var(--size, 64px); height: var(--size, 64px); stroke: var(--flame-hi); stroke-width: 1.25; translate: 0 -6%; }
</style>
