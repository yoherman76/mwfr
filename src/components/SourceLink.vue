<script setup>
import SiteIcon from './SiteIcon.vue';

defineProps({
  url: { type: String, required: true },
  compact: Boolean
});
</script>

<template>
  <a :href="url" target="_blank" rel="noopener noreferrer"
    class="inline-flex w-fit items-center"
    :class="compact ? 'mt-[9px] gap-[5px] text-xs font-[590] underline underline-offset-[3px]' : 'gap-[9px] text-[13px] font-[620] hover:underline hover:underline-offset-4'">
    <slot /> <SiteIcon name="arrow" :class="compact ? 'text-xs' : 'text-base'" />
  </a>
</template>
