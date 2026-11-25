<!-- Settings, About: license, fan-project note, source link, hosting note and the version number. -->
<script lang="ts">
  import Icon from '../shared/Icon.svelte';

  const version: string = import.meta.env.VITE_APP_VERSION || 'dev'; // set by the release workflow
</script>

<section>
  <h3 class="label">About</h3>
  <p>LIFE VI is free and open source under the GPL-3.0 license. It is a fan project and is not affiliated with Rockstar Games or Take-Two Interactive.</p>
  <a class="row-act" href="https://github.com/xThrasherrr/life-vi" target="_blank" rel="noopener noreferrer"><Icon name="code" />Source code on GitHub</a>
  <p class="note">GitHub hosts this page and keeps standard visit logs, as any website host does. Your LIFE VI data is never sent to it.</p>
  <p class="note">Version {version}</p>
</section>
