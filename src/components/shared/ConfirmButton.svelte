<!-- A button that asks for a second tap before doing something that can't be undone, like deleting a mission or erasing everything. -->
<script lang="ts">
  import type { IconName } from '../../lib/icons';
  import Icon from './Icon.svelte';

  interface Props {
    label: string;
    class: string; // the button style: "ghost danger" or "row-act danger"
    icon?: IconName;
    onconfirm: () => void;
  }

  let { label, class: style, icon, onconfirm }: Props = $props();
  let armed = $state(false);

  function onclick() {
    if (!armed) {
      armed = true;
      return;
    }
    armed = false;
    onconfirm();
  }
</script>

<button type="button" class={style} class:armed {onclick}>
  {#if icon}<Icon name={icon} />{/if}{armed ? 'Tap again to confirm' : label}
</button>
