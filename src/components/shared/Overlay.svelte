<!-- A full-screen layer over the game with a blurred backdrop. It moves focus in when it opens and gives it back when it closes. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Attachment } from 'svelte/attachments';

  interface Props {
    labelledby: string;
    describedby?: string;
    role?: 'dialog' | 'alertdialog';
    kind?: 'card' | 'sheet' | 'complete' | 'burnt';
    focus?: string; // selector for what gets focus when it opens
    onclick?: () => void;
    children: Snippet;
  }

  let { labelledby, describedby, role = 'dialog', kind = 'card', focus = 'button, input', onclick, children }: Props = $props();

  const moveFocus: Attachment<HTMLElement> = (node) => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    node.querySelector<HTMLElement>(focus)?.focus();
    // Wait until the game behind is no longer inert, or the focus call is ignored
    return () => queueMicrotask(() => {
      if (opener?.isConnected && !opener.closest('[inert]')) opener.focus();
    });
  };
</script>

<!-- The click handler is for "tap anywhere to close" on Mission complete; keyboards have its Continue button and Escape -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<div
  class="overlay"
  class:sheet-overlay={kind === 'sheet'}
  class:complete={kind === 'complete'}
  class:burnt={kind === 'burnt'}
  {role}
  aria-modal="true"
  aria-labelledby={labelledby}
  aria-describedby={describedby}
  {onclick}
  {@attach moveFocus}
>
  {@render children()}
</div>

<style>
  .overlay {
    position: fixed; inset: 0; z-index: 8; max-width: 480px; margin: 0 auto;
    display: grid; place-items: center; overflow-y: auto;
    padding: calc(env(safe-area-inset-top, 0px) + 24px) max(20px, env(safe-area-inset-right, 0px)) calc(env(safe-area-inset-bottom, 0px) + 24px) max(20px, env(safe-area-inset-left, 0px));
    background: rgba(10, 10, 9, 0.52);
    -webkit-backdrop-filter: blur(14px) saturate(0.75); backdrop-filter: blur(14px) saturate(0.75);
    animation: fade-in 0.22s ease both;
  }
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { .overlay { background: rgba(10, 10, 9, 0.92); } }
  @keyframes fade-in { from { opacity: 0; } }
  .sheet-overlay { place-items: stretch; align-content: start; padding-top: calc(env(safe-area-inset-top, 0px) + 14px); padding-left: max(12px, env(safe-area-inset-left, 0px)); padding-right: max(12px, env(safe-area-inset-right, 0px)); }
  .complete { z-index: 9; cursor: pointer; }
  .burnt { z-index: 10; background: rgba(0, 0, 0, 0.4); }
  @media (prefers-reduced-motion: reduce) {
    .overlay { animation: none; }
  }
</style>
