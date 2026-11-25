<!-- Settings, Install: how to add LIFE VI to the home screen, plus a one-tap Install button where the browser offers one. -->
<script lang="ts">
  import { install, promptInstall } from '../../lib/pwa.svelte';
  import Icon from '../shared/Icon.svelte';
</script>

<section>
  <h3 class="label">Install</h3>
  <p>On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open the browser menu and tap Install app.</p>
  {#if install.prompt}
    <button class="row-act" onclick={promptInstall}><Icon name="download" />Install LIFE VI</button>
  {/if}
</section>
