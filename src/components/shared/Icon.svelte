<!-- One icon from the sprite. Its size and colour come from CSS: the global .i class, then whatever the parent sets. -->
<script lang="ts">
  import type { IconName } from '../../lib/icons';

  interface Props {
    name: IconName;
    solid?: boolean;
  }

  let { name, solid = false }: Props = $props();
</script>

<svg class="i" class:solid aria-hidden="true"><use href="#i-{name}" /></svg>
