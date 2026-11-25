<!-- Settings, Your data: download a backup file, or restore one after checking it and asking first. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { dayKey, validateState, type GameState } from '../../lib/logic';
  import Icon from '../shared/Icon.svelte';

  const MAX_BACKUP_BYTES = 256 * 1024;
  let pending = $state.raw<GameState | null>(null); // a checked backup waiting on "Replace my data"
  let message = $state('');

  function download() {
    const blob = new Blob([game.backup()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `life-vi-backup-${dayKey(Date.now())}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    message = 'Backup downloaded. Keep it somewhere safe, like your cloud drive.';
  }

  // Everything in the file goes through validateState before it can touch the save
  async function pick(e: Event & { currentTarget: HTMLInputElement }) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    pending = null;
    if (file.size > MAX_BACKUP_BYTES) {
      message = 'That file is too big to be a LIFE VI backup.';
      return;
    }
    try {
      pending = validateState(JSON.parse(await file.text()));
      message = '';
    } catch {
      message = "That file isn't a LIFE VI backup, or it's damaged.";
    }
  }

  function replace() {
    if (!pending) return;
    game.restore(pending);
    pending = null;
    message = 'Backup restored.';
  }
</script>

<section>
  <h3 class="label">Your data</h3>
  <p>Everything you log stays on this device. Nothing is sent anywhere and there is no account, so a backup file is the only way to move to a new phone.</p>
  <div class="btn-col">
    <button class="row-act" onclick={download}><Icon name="download" />Download a backup</button>
    <label class="row-act file-act"><Icon name="upload" />Restore a backup<input type="file" accept="application/json,.json" onchange={pick} /></label>
  </div>
  {#if pending}
    <div class="confirm">
      <p>Replace everything on this device with the backup saved {new Date(pending.last).toLocaleString()}? This can't be undone.</p>
      <div class="btn-row">
        <button class="c-btn" onclick={replace}>Replace my data</button>
        <button class="ghost" onclick={() => (pending = null)}>Cancel</button>
      </div>
    </div>
  {/if}
  <p class="note" role="status">{message}</p>
</section>

<style>
  .file-act { position: relative; }
  .file-act input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; }
  .file-act:focus-within { outline: 2px solid var(--white); outline-offset: 2px; }
  .confirm { display: grid; gap: 8px; padding: 12px; background: var(--row); border: 1px solid rgba(210, 28, 48, 0.6); }
  .confirm p { color: var(--white); }
</style>
