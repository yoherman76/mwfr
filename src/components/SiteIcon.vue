<script setup>
defineProps({
  name: { type: String, required: true }
});

const paths = {
  arrow: 'M6 18 18 6M8 6h10v10',
  down: 'M12 3v17m-7-7 7 7 7-7',
  close: 'm6 6 12 12M18 6 6 18'
};
</script>

<template>
  <svg class="size-[1em] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="name === 'search'">
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 4 4" />
    </template>
    <template v-else-if="name === 'expand'">
      <path d="M5 12h14" />
      <path class="origin-center rotate-90 transition-[rotate,opacity] duration-[230ms] group-open:rotate-0 group-open:opacity-0 motion-reduce:transition-none" d="M5 12h14" />
    </template>
    <path v-else :d="paths[name]" />
  </svg>
</template>
