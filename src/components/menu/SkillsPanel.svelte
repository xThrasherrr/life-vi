<!-- The Skills tab: one row per skill with its level and progress to the next. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import SkillRow from './SkillRow.svelte';

  let { hidden }: { hidden: boolean } = $props();
</script>

<div class="skills" id="panel-skills" role="tabpanel" aria-labelledby="tab-skills" {hidden}>
  <SkillRow name="Stamina" skill={game.s.skills.stamina} hint="Grows with every walk you log" />
  <SkillRow name="Sleep" skill={game.s.skills.sleep} hint="Grows with every night of 7 hours or more" />
  <SkillRow name="Discipline" skill={game.s.skills.discipline} hint="Grows when you finish missions and focus sessions" />
</div>

<style>
  .skills { width: 100%; display: grid; gap: 8px; }
</style>
