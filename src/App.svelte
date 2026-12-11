<!-- LIFE VI's root: the game screen (HUD, menu, item bar), every overlay on top of it, and the clock that keeps the bars draining. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import AlertsSheet from './components/alerts/AlertsSheet.svelte';
  import Backdrop from './components/Backdrop.svelte';
  import Hud from './components/hud/Hud.svelte';
  import ItemBar from './components/items/ItemBar.svelte';
  import Menu from './components/menu/Menu.svelte';
  import RelationshipSheet from './components/relationship/RelationshipSheet.svelte';
  import TaskForm from './components/relationship/TaskForm.svelte';
  import MissionForm from './components/missions/MissionForm.svelte';
  import BurntOut from './components/screens/BurntOut.svelte';
  import GapPrompt from './components/screens/GapPrompt.svelte';
  import Intro from './components/screens/Intro.svelte';
  import MissionComplete from './components/screens/MissionComplete.svelte';
  import SleepScreen from './components/screens/SleepScreen.svelte';
  import SettingsSheet from './components/settings/SettingsSheet.svelte';
  import IconSprite from './components/shared/IconSprite.svelte';
  import { game } from './lib/game.svelte';
  import { ui } from './lib/ui.svelte';

  // Anything on top of the game takes it out of the tab order and away from screen readers
  const covered = $derived(
    !game.s.seenIntro || game.gap !== null || ui.sheet !== null || ui.completed !== null || game.sleeping || game.burntOut,
  );

  onMount(() => {
    game.update();
    const timer = setInterval(() => game.update(), 10e3);
    return () => clearInterval(timer);
  });

  function onvisibilitychange() {
    if (document.visibilityState === 'visible') game.update();
    else game.save();
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') ui.closeTop();
  }
</script>

<svelte:window {onkeydown} onpagehide={() => game.save()} />
<svelte:document {onvisibilitychange} />

<IconSprite />
<main class="screen" class:wasted={game.burntOut}>
  <Backdrop />
  <div class="game" inert={covered}>
    <!-- A restored or erased save starts the screen over, so no animation fires for the jump -->
    {#key game.epoch}
      <Hud />
      <Menu />
      <ItemBar />
    {/key}
  </div>

  {#if !game.s.seenIntro}<Intro />{/if}
  {#if game.gap}<GapPrompt gap={game.gap} />{/if}
  {#if ui.sheet === 'alerts'}
    <AlertsSheet />
  {:else if ui.sheet === 'form'}
    <MissionForm missionId={ui.editingId} />
  {:else if ui.sheet === 'settings'}
    <SettingsSheet />
  {:else if ui.sheet === 'relationship'}
    <RelationshipSheet />
  {:else if ui.sheet === 'task'}
    <TaskForm taskId={ui.editingTaskId} />
  {/if}
  {#if ui.completed}<MissionComplete completed={ui.completed} />{/if}
  {#if game.sleeping}<SleepScreen />{/if}
  {#if game.burntOut}<BurntOut />{/if}
</main>
<div class="sr" aria-live="polite">{ui.spoken}</div>

<style>
  .game { display: contents; } /* the HUD, menu and item bar stay flex children of .screen */
</style>
