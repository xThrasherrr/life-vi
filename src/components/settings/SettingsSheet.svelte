<!-- The Settings sheet: backup and restore, install, erase, and about. -->
<script lang="ts">
  import { ui } from '../../lib/ui.svelte';
  import Sheet from '../shared/Sheet.svelte';
  import AboutSection from './AboutSection.svelte';
  import DataSection from './DataSection.svelte';
  import EraseSection from './EraseSection.svelte';
  import InstallSection from './InstallSection.svelte';
</script>

<Sheet id="settings" title="Settings" closeLabel="Close settings" onclose={() => ui.closeSheet()}>
  <DataSection />
  <InstallSection />
  <EraseSection />
  <AboutSection />
</Sheet>
