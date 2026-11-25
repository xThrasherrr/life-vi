<!-- The middle of the screen: the Missions and Skills tabs, over the mission wheel or the skills list. -->
<script lang="ts">
  import { ui } from '../../lib/ui.svelte';
  import MissionWheel from './MissionWheel.svelte';
  import SkillsPanel from './SkillsPanel.svelte';
</script>

<div class="menu">
  <div class="tabs" role="tablist" aria-label="Menu">
    <button class="tab" role="tab" id="tab-missions" aria-selected={ui.tab === 'missions'} aria-controls="panel-missions" onclick={() => (ui.tab = 'missions')}>Missions</button>
    <button class="tab" role="tab" id="tab-skills" aria-selected={ui.tab === 'skills'} aria-controls="panel-skills" onclick={() => (ui.tab = 'skills')}>Skills</button>
  </div>
  <MissionWheel hidden={ui.tab !== 'missions'} />
  <SkillsPanel hidden={ui.tab !== 'skills'} />
</div>

<style>
  .menu { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
</style>
