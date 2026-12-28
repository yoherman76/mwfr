<script setup>
defineProps({ perk: { type: Object, required: true } });
const iconSheet = `url("${import.meta.env.BASE_URL}images/guide/insignias.webp")`;
</script>

<template>
  <span aria-hidden="true" class="emblem" :style="{ '--column': perk.icon, '--row': perk.slot - 1, '--icon-sheet': iconSheet }"></span>
</template>

<style scoped>
.emblem {
  display: block;
  aspect-ratio: 1;
  flex-shrink: 0;
  background-color: currentColor;
  /* The six columns and three rows follow the order of the perks in the guide. */
  mask-image: var(--icon-sheet);
  mask-mode: luminance;
  mask-size: 675% auto;
  mask-position: calc(2.8% + var(--column) * 19%) calc(3.75% + var(--row) * 45.7%);
  mask-repeat: no-repeat;
}
</style>
