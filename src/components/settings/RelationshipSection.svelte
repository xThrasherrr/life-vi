<!-- Settings, Relationship: turn the relationship page on with your partner's name, rename them, or turn it off. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { game } from '../../lib/game.svelte';
  import { MAX_NAME } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';

  const rel = $derived(game.s.rel);
  let on = $state(untrack(() => game.s.rel.on));
  let name = $state(untrack(() => game.s.rel.name));
  let message = $state('');
  let error = $state('');

  // Turning it off takes effect straight away; turning it on waits for a name
  function toggle() {
    error = message = '';
    if (!on && rel.on) {
      game.setRelationship(false);
      message = `Relationship hidden. ${rel.name}'s tasks and rating are kept for when you turn it back on.`;
    }
  }

  function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    const opening = !rel.on;
    try {
      game.setRelationship(true, name);
      name = rel.name;
      error = '';
      message = '';
      if (opening) ui.sheet = 'relationship';
      else message = 'Saved.';
    } catch (err) {
      error = err instanceof Error ? err.message : 'That name could not be saved.';
    }
  }
</script>

<section>
  <h3 class="label">Relationship</h3>
  <label class="check"><input type="checkbox" bind:checked={on} onchange={toggle} /><span>I have a partner</span></label>
  {#if on}
    <label class="label" for="partner-name">Partner's name</label>
    <form class="name-row" novalidate {onsubmit}>
      <input id="partner-name" maxlength={MAX_NAME} autocomplete="off" enterkeyhint="done" placeholder="Their name" bind:value={name} />
      <button type="submit" class="c-btn">Save</button>
    </form>
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
  {/if}
  <p class="note" role="status">{message}</p>
</section>

<style>
  .check { display: flex; gap: 10px; align-items: center; cursor: pointer; }
  .check input { width: 20px; height: 20px; accent-color: var(--love); margin: 0; }
  .name-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
  .name-row input {
    width: 100%; font-size: 16px; padding: 10px 12px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 0; color: var(--white);
  }
  .name-row input::placeholder { color: rgba(244, 244, 241, 0.45); }
  .name-row input:focus-visible { outline: 2px solid var(--white); outline-offset: 0; }
  .name-row .c-btn { min-width: 84px; padding: 0 18px; font-size: 16px; }
  section .form-error { color: var(--late); font-family: var(--font-hud); font-weight: 700; font-size: 16px; }
</style>
