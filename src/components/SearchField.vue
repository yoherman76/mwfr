<script setup>
import { ref } from 'vue';
import SiteIcon from './SiteIcon.vue';

defineProps({
  id: String,
  label: { type: String, required: true },
  placeholder: String
});

const value = defineModel({ type: String, required: true });
const input = ref(null);

defineExpose({ focus: () => input.value.focus() });
</script>

<template>
  <label class="field-control flex w-[min(285px,100%)] min-w-0 items-center gap-2 px-3 max-[650px]:w-full">
    <SiteIcon name="search" class="text-[19px] text-(--nav-accent) forced-colors:text-current" />
    <span class="sr-only">{{ label }}</span>
    <input :id="id" ref="input" v-model="value" class="h-[42px] w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-(--control-muted) max-[650px]:text-base"
      type="search" :placeholder="placeholder" autocomplete="off">
  </label>
</template>
