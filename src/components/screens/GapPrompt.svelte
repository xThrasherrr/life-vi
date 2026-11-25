<!-- Asked after 4+ hours away: were you asleep? Yes refills the bars as sleep; No drains them for the time away. -->
<script lang="ts">
  import { fmtTime, fmtWhen } from '../../lib/format';
  import { game } from '../../lib/game.svelte';
  import { durationText, type Gap } from '../../lib/logic';
  import Overlay from '../shared/Overlay.svelte';

  let { gap }: { gap: Gap } = $props();
</script>

<Overlay labelledby="gap-title">
  <div class="card">
    <h2 class="big-title" id="gap-title">Welcome back</h2>
    <p>You were away {durationText(gap.to - gap.from)}, from {fmtWhen(gap.from, game.now)} to {fmtTime(gap.to)}. Were you asleep?</p>
    <div class="btn-col">
      <button class="c-btn big" onclick={() => game.answerGap(true)}>Yes, I slept</button>
      <button class="ghost" onclick={() => game.answerGap(false)}>No, I was awake</button>
    </div>
  </div>
</Overlay>
