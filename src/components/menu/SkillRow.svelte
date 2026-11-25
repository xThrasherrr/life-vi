<!-- One skill: name, level, a bar of progress to the next level and how to grow it. -->
<script lang="ts">
  import type { Skill } from '../../lib/logic';
  import Bar from '../shared/Bar.svelte';

  interface Props {
    name: string;
    skill: Skill;
    hint: string;
  }

  let { name, skill, hint }: Props = $props();
</script>

<div class="skill">
  <div class="skill-head">
    <span class="skill-name">{name}</span>
    <span class="skill-lv">LV {skill.lv}</span>
  </div>
  <Bar value={skill.xp} />
  <span class="skill-hint">{hint}</span>
</div>

<style>
  .skill { --c: var(--white); --dim: rgba(255, 255, 255, 0.14); --bar-h: 6px; background: var(--tile); padding: 10px 12px; display: grid; gap: 5px; }
  .skill-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .skill-name { font-family: var(--font-hud); font-weight: 800; font-size: 17px; text-transform: uppercase; }
  .skill-lv { font-family: var(--font-hud); font-weight: 700; font-size: 15px; font-variant-numeric: tabular-nums; }
  .skill-hint { font-size: 13px; color: var(--muted); }
</style>
