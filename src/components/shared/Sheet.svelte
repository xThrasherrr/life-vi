<!-- A full-height sheet over the game (Alerts, Settings, the mission form, the relationship page): a title tab, a close button and the content below. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import Overlay from './Overlay.svelte';

  interface Props {
    id: string; // prefix for the title's id
    title: string;
    closeLabel: string;
    onclose: () => void;
    focus?: string; // selector for what gets focus when it opens; the close button by default
    sunset?: boolean; // the relationship page's dusk backdrop instead of the plain blur
    children: Snippet;
  }

  let { id, title, closeLabel, onclose, focus, sunset = false, children }: Props = $props();
</script>

<Overlay kind={sunset ? 'sunset' : 'sheet'} labelledby="{id}-title" {focus}>
  <div class="sheet">
    <div class="sheet-head">
      <div class="tabs"><h2 class="tab is-on" id="{id}-title">{title}</h2></div>
      <button type="button" class="close" aria-label={closeLabel} onclick={onclose}><Icon name="x" /></button>
    </div>
    {@render children()}
  </div>
</Overlay>

<style>
  .sheet { display: grid; gap: 18px; align-content: start; margin: 0; }
  .sheet-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .close { width: 40px; height: 40px; display: grid; place-items: center; background: var(--tile); border: 2px solid transparent; cursor: pointer; transition: border-color 0.12s; }
  .close:hover { border-color: var(--white); }
  /* Shared by every sheet's content */
  .sheet :global(section) { display: grid; gap: 8px; }
  .sheet :global(h3) { margin: 0; }
  .sheet :global(p) { margin: 0; color: var(--muted); }
  .sheet :global(.note) { font-size: 13px; }
</style>
