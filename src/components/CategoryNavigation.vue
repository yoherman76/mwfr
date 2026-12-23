<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createCategoryMotion } from '../category-motion.js';
import NavigationButton from './NavigationButton.vue';

defineProps({
  id: String,
  categories: { type: Object, required: true },
  label: { type: String, required: true },
  scrollable: Boolean
});

const active = defineModel({ type: String, required: true });
const viewport = ref(null);
const list = ref(null);
const indicator = ref(null);
let motion;

onMounted(() => {
  motion = createCategoryMotion(list.value, indicator.value);
});

watch(active, () => {
  motion?.select(list.value.querySelector('[aria-pressed="true"]'));
}, { flush: 'post' });

onBeforeUnmount(() => motion?.destroy());

defineExpose({ scrollToStart: () => { viewport.value.scrollLeft = 0; } });
</script>

<template>
  <div class="navigation-strip">
    <div ref="viewport" class="frame" :class="{ 'overflow-x-auto': scrollable }">
      <div :id="id" ref="list" class="category-nav relative isolate flex gap-y-(--nav-gap)" role="group" :aria-label="label"
        :class="scrollable ? 'min-w-max' : 'flex-wrap'">
        <NavigationButton v-for="(text, key) in categories" :key="key" :data-family="key" :aria-pressed="active === key"
          class="min-h-13 flex-auto px-3 text-center text-xs whitespace-nowrap"
          @click="active = key">{{ text }}</NavigationButton>
        <span ref="indicator" data-category-indicator class="nav-tab pointer-events-none absolute top-0 left-0 -z-1"
          aria-hidden="true" hidden></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.category-nav > .nav-tab {
  background-size: calc(100% - var(--nav-gap)) 100%;
  background-position: center;
  background-repeat: no-repeat;
}

@media (forced-colors: none) {
  .category-nav > .nav-tab:is(:hover, [aria-pressed="true"], [data-category-indicator]) {
    --category-line-inset: calc(var(--nav-gap) / 2);
    border-image: linear-gradient(
      to right,
      var(--control-border) var(--category-line-inset),
      var(--nav-active-line) var(--category-line-inset) calc(100% - var(--category-line-inset)),
      var(--control-border) calc(100% - var(--category-line-inset))
    ) 1 0;
  }
}

.category-nav:has([data-category-indicator]:not([hidden])) button[aria-pressed="true"] {
  border-bottom-color: var(--control-border);
  border-image: none;
  background-image: none;
}
</style>
