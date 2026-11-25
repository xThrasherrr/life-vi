<!-- A thin HUD bar filled to a 0-100 value. With a label it is announced as a meter (the vitals); without one it is decoration (skills). -->
<script lang="ts">
  interface Props {
    value: number;
    label?: string;
    notch?: boolean; // the mark at the halfway point on the Health bar
  }

  let { value, label, notch = false }: Props = $props();
</script>

<div
  class="bar"
  class:notch
  role={label ? 'meter' : undefined}
  aria-label={label}
  aria-valuemin={label ? 0 : undefined}
  aria-valuemax={label ? 100 : undefined}
  aria-valuenow={label ? Math.round(value) : undefined}
>
  <span class="fill" style:transform="scaleX({value / 100})"></span>
</div>

<style>
  /* Colours come from --c and --dim on an ancestor (.c-health and friends); height from --bar-h */
  .bar { position: relative; height: var(--bar-h, 7px); background: var(--dim); overflow: hidden; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55); }
  .fill { position: absolute; inset: 0; background: var(--c); transform-origin: left; transition: transform 0.4s ease-out; }
  .notch::after { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: rgba(0, 0, 0, 0.5); }
  @media (prefers-reduced-motion: reduce) {
    .fill { transition: none; }
  }
</style>
