<!-- One row in the Alerts sheet: something on the left (a badge or icon), who it's from and the message, and something on the right. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    who: string;
    msg: string;
    unread?: boolean;
    lead: Snippet;
    trail?: Snippet;
  }

  let { who, msg, unread = false, lead, trail }: Props = $props();
</script>

<li class="alert-row" class:unread>
  {@render lead()}
  <div class="alert-text">
    <span class="who">{who}</span>
    <span class="msg">{msg}</span>
  </div>
  {@render trail?.()}
</li>

<style>
  .alert-row { display: grid; grid-template-columns: 20px minmax(0, 1fr) auto; gap: 10px; align-items: start; padding: 10px 12px; background: var(--row); border-left: 3px solid transparent; }
  .unread { border-left-color: var(--white); }
  .alert-row > :global(.i) { margin-top: 1px; }
  .alert-text { display: grid; gap: 2px; min-width: 0; }
  .who { font-family: var(--font-hud); font-weight: 800; font-size: 14px; letter-spacing: 0.03em; text-transform: uppercase; }
  .msg { font-size: 14px; overflow-wrap: anywhere; }
</style>
