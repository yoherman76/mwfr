<script setup>
defineProps({
  title: { type: String, required: true },
  entries: { type: Array, required: true },
  ordered: Boolean
});
</script>

<template>
  <section v-if="entries.length" :aria-label="title" class="mt-[17px] border-t border-(--control-border) pt-3">
    <h3 class="text-sm font-bold">{{ title }}</h3>
    <component :is="ordered ? 'ol' : 'ul'" class="mt-1.5 pl-[1.6em] text-[13px] leading-[1.65] [columns:2_135px]" :class="ordered ? 'list-decimal' : 'list-disc'">
      <li v-for="entry in entries" :key="entry" class="break-inside-avoid pl-[3px]">{{ entry }}</li>
    </component>
  </section>
</template>
