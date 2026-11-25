<!-- Settings, Start over: erase everything on this device after a second tap, then show the welcome screen again. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { ui } from '../../lib/ui.svelte';
  import ConfirmButton from '../shared/ConfirmButton.svelte';

  function erase() {
    game.erase();
    ui.selectedId = null;
    ui.closeSheet();
  }
</script>

<section>
  <h3 class="label">Start over</h3>
  <ConfirmButton class="row-act danger" icon="trash-2" label="Erase everything" onconfirm={erase} />
</section>
