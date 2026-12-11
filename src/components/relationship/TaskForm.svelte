<!-- The New task / Edit task sheet for the relationship page: name, an optional description, and Delete when editing. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { game } from '../../lib/game.svelte';
  import { MAX_NOTE, MAX_TITLE } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import ConfirmButton from '../shared/ConfirmButton.svelte';
  import Sheet from '../shared/Sheet.svelte';

  let { taskId }: { taskId: number | null } = $props();

  // The fields start from the task as it was when the form opened
  const editing = untrack(() => game.s.rel.tasks.find((t) => t.id === taskId) ?? null);
  const name = untrack(() => game.s.rel.name);
  let title = $state(editing?.title ?? '');
  let note = $state(editing?.note ?? '');
  let error = $state('');

  function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    try {
      game.saveTask(editing?.id ?? null, { title, note });
      ui.closeSheet();
    } catch (err) {
      error = err instanceof Error ? err.message : 'That task could not be saved.';
    }
  }

  function remove() {
    if (editing) game.deleteTask(editing.id);
    ui.closeSheet();
  }
</script>

<Sheet id="task" title={editing ? 'Edit task' : 'New task'} closeLabel="Back to {name}" onclose={() => ui.closeSheet()} focus="#rel-task-title" sunset>
  <form class="form" novalidate {onsubmit}>
    <div class="field">
      <label class="label" for="rel-task-title">Task</label>
      <input id="rel-task-title" maxlength={MAX_TITLE} required autocomplete="off" enterkeyhint="next" placeholder="Get {name} a coffee" bind:value={title} />
    </div>
    <div class="field">
      <label class="label" for="task-note">Description (optional)</label>
      <textarea id="task-note" maxlength={MAX_NOTE} rows="3" placeholder="Pick it up on the way home from work." bind:value={note}></textarea>
      <span class="count">{note.length}/{MAX_NOTE}</span>
    </div>
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <div class="form-actions">
      {#if editing}<ConfirmButton class="ghost danger" label="Delete" onconfirm={remove} />{/if}
      <button type="submit" class="c-btn big">Save task</button>
    </div>
  </form>
</Sheet>

<style>
  .form { display: grid; gap: 18px; }
  .field { display: grid; gap: 8px; }
  input, textarea {
    width: 100%; font: inherit; font-size: 16px; padding: 10px 12px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 0; color: var(--white);
  }
  textarea { resize: none; }
  input::placeholder, textarea::placeholder { color: rgba(244, 244, 241, 0.45); }
  input:focus-visible, textarea:focus-visible { outline: 2px solid var(--white); outline-offset: 0; }
  .count { justify-self: end; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; margin-top: -4px; }
  .form .form-error { color: var(--late); font-family: var(--font-hud); font-weight: 700; font-size: 16px; }
  .form-actions { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .form-actions .c-btn { margin-left: auto; }
</style>
