<script setup>
import SiteIcon from './SiteIcon.vue';
</script>

<template>
  <details class="disclosure group">
    <summary class="nav-tab active-surface-hover grid min-h-11 list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-2 py-2.5 motion-safe:transition-colors motion-safe:duration-[390ms] motion-safe:ease-arrive [&::-webkit-details-marker]:hidden">
      <span class="min-w-0"><slot name="summary" /></span>
      <SiteIcon name="chevron" class="mr-1 text-[19px] group-open:rotate-180 motion-safe:transition-transform" />
    </summary>
    <slot />
  </details>
</template>
