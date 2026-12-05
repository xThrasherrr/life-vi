<!-- The New mission / Edit mission sheet: name, icon, optional deadline, repeat daily, and Delete when editing. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { fromLocalInput, toLocalInput } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { MAX_TITLE } from '../../lib/logic';
  import { ui } from '../../lib/ui.svelte';
  import ConfirmButton from '../shared/ConfirmButton.svelte';
  import Sheet from '../shared/Sheet.svelte';
  import IconPicker from './IconPicker.svelte';

  let { missionId }: { missionId: number | null } = $props();

  // The fields start from the mission as it was when the form opened
  const editing = untrack(() => game.s.missions.find((m) => m.id === missionId) ?? null);
  let title = $state(editing?.title ?? '');
  let icon = $state<string>(editing?.icon ?? 'shirt');
  let due = $state(editing?.due != null ? toLocalInput(editing.due) : '');
  let daily = $state(editing?.daily ?? false);
  let error = $state('');

  function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    try {
      const m = game.saveMission(editing?.id ?? null, { title, icon, due: fromLocalInput(due), daily });
      ui.selectedId = m.id;
      ui.tab = 'missions';
      ui.closeSheet();
    } catch (err) {
      error = err instanceof Error ? err.message : 'That mission could not be saved.';
    }
  }

  function clearDue() {
    due = '';
    daily = false;
  }

  function remove() {
    if (editing) game.deleteMission(editing.id);
    ui.closeSheet();
  }
</script>

<Sheet id="form" title={editing ? 'Edit mission' : 'New mission'} closeLabel="Close" onclose={() => ui.closeSheet()} focus="#mission-title">
  <form class="form" novalidate {onsubmit}>
    <div class="field">
      <label class="label" for="mission-title">Name</label>
      <input id="mission-title" name="title" maxlength={MAX_TITLE} required autocomplete="off" enterkeyhint="done" placeholder="Do the laundry" bind:value={title} />
    </div>
    <fieldset class="field">
      <legend class="label">Icon</legend>
      <IconPicker bind:value={icon} />
    </fieldset>
    <div class="field">
      <label class="label" for="mission-due">Deadline (optional)</label>
      <div class="due-row">
        <input id="mission-due" name="due" type="datetime-local" bind:value={due} />
        <button type="button" class="ghost" onclick={clearDue}>No deadline</button>
      </div>
    </div>
    <label class="check"><input type="checkbox" name="daily" bind:checked={daily} /><span>Repeat every day at this time</span></label>
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <div class="form-actions">
      {#if editing}<ConfirmButton class="ghost danger" label="Delete" onconfirm={remove} />{/if}
      <button type="submit" class="c-btn big">Save mission</button>
    </div>
  </form>
</Sheet>

<style>
  .form { display: grid; gap: 18px; }
  .field { display: grid; gap: 8px; }
  fieldset.field { border: 0; margin: 0; padding: 0; min-width: 0; }
  input:not([type="checkbox"]) {
    width: 100%; font-size: 16px; padding: 10px 12px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 0; color: var(--white);
  }
  input::placeholder { color: rgba(244, 244, 241, 0.45); }
  input:focus-visible { outline: 2px solid var(--white); outline-offset: 0; }
  .due-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
  .check { display: flex; gap: 10px; align-items: center; cursor: pointer; }
  .check input { width: 20px; height: 20px; accent-color: var(--white); margin: 0; }
  .form .form-error { color: var(--late); font-family: var(--font-hud); font-weight: 700; font-size: 16px; } /* .form raises it above the Sheet's grey paragraph rule */
  .form-actions { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .form-actions .c-btn { margin-left: auto; }
</style>
