<!-- The Alerts sheet: why you're wanted (with a jump to each late mission), then messages, newest first. Closing marks them read. -->
<script lang="ts">
  import { fmtWhen } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { ui } from '../../lib/ui.svelte';
  import Badge from '../shared/Badge.svelte';
  import Icon from '../shared/Icon.svelte';
  import Sheet from '../shared/Sheet.svelte';
  import AlertRow from './AlertRow.svelte';

  function openMission(id: number) {
    ui.selectedId = id;
    ui.tab = 'missions';
    ui.closeSheet();
  }
</script>

<Sheet id="alerts" title="Alerts" closeLabel="Close alerts" onclose={() => ui.closeSheet()}>
  <section aria-labelledby="wanted-head">
    <h3 class="label" id="wanted-head">Wanted</h3>
    <ul class="alert-list">
      {#each game.reasons as reason (reason.key)}
        <AlertRow who="Dispatch" msg={reason.text}>
          {#snippet lead()}<Badge icon={reason.icon} />{/snippet}
          {#snippet trail()}
            {#if reason.missionId !== null}
              {@const id = reason.missionId}
              <button class="row-btn" aria-label="Open this mission" onclick={() => openMission(id)}>Open</button>
            {/if}
          {/snippet}
        </AlertRow>
      {/each}
    </ul>
    {#if game.reasons.length === 0}<p class="empty">All quiet. No one's looking for you.</p>{/if}
  </section>
  <section aria-labelledby="msg-head">
    <h3 class="label" id="msg-head">Messages</h3>
    <ul class="alert-list">
      {#each game.s.alerts as alert (alert.id)}
        <AlertRow who={alert.from} msg={alert.msg} unread={!alert.read}>
          {#snippet lead()}<Icon name="message-square" />{/snippet}
          {#snippet trail()}<span class="when">{fmtWhen(alert.at, game.now)}</span>{/snippet}
        </AlertRow>
      {/each}
    </ul>
    {#if game.s.alerts.length === 0}
      <p class="empty">No messages yet. They show up here when your bars run low, missions run late or skills level up.</p>
    {/if}
  </section>
</Sheet>

<style>
  .alert-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .when { font-family: var(--font-hud); font-weight: 600; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .row-btn { font-family: var(--font-hud); font-weight: 800; font-size: 13px; text-transform: uppercase; background: var(--white); color: var(--ink); border: 0; padding: 4px 10px 3px; cursor: pointer; align-self: center; }
  .empty { margin: 0; font-size: 14px; color: var(--muted); padding: 10px 12px; background: var(--row); }
</style>
