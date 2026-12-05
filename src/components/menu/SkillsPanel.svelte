<!-- The Skills tab: one row per skill with its level and progress to the next. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { SKILLS, SKILL_NAMES, type SkillName } from '../../lib/logic';
  import SkillRow from './SkillRow.svelte';

  let { hidden }: { hidden: boolean } = $props();

  const HINTS: Record<SkillName, string> = {
    stamina: 'Grows with every walk you log',
    sleep: 'Grows with every night of 7 hours or more',
    discipline: 'Grows when you finish missions and focus sessions',
  };
</script>

<div class="skills" id="panel-skills" role="tabpanel" aria-labelledby="tab-skills" {hidden}>
  {#each SKILLS as k (k)}<SkillRow name={SKILL_NAMES[k]} skill={game.s.skills[k]} hint={HINTS[k]} />{/each}
</div>

<style>
  .skills { width: 100%; display: grid; gap: 8px; }
</style>
