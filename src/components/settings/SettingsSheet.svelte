<!-- The Settings sheet: the relationship toggle, backup and restore, install, erase, and about. -->
<script lang="ts">
  import { game } from '../../lib/game.svelte';
  import { ui } from '../../lib/ui.svelte';
  import Sheet from '../shared/Sheet.svelte';
  import AboutSection from './AboutSection.svelte';
  import DataSection from './DataSection.svelte';
  import EraseSection from './EraseSection.svelte';
  import InstallSection from './InstallSection.svelte';
  import RelationshipSection from './RelationshipSection.svelte';
</script>

<Sheet id="settings" title="Settings" closeLabel="Close settings" onclose={() => ui.closeSheet()}>
  <!-- A restored backup starts the section over, so its fields show the restored relationship -->
  {#key game.epoch}<RelationshipSection />{/key}
  <DataSection />
  <InstallSection />
  <EraseSection />
  <AboutSection />
</Sheet>
