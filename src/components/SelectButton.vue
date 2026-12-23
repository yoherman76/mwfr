<script setup>
import SiteIcon from './SiteIcon.vue';

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Object, required: true }
});

const value = defineModel({ type: String, required: true });
</script>

<template>
  <label class="relative inline-grid w-[min(12.5rem,100%)] min-w-0">
    <span class="sr-only">{{ label }}</span>
    <select :id="id" v-model="value" class="select-input field-control w-full min-w-0 items-center py-2 ps-3 pe-8 text-sm font-medium">
      <option v-for="(text, key) in options" :key="key" :value="key">{{ text }}</option>
    </select>
    <SiteIcon name="chevron" class="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-(--nav-accent) forced-colors:hidden" />
  </label>
</template>

<style scoped>
@media (forced-colors: none) {
  .select-input { appearance: none; }

  @supports (appearance: base-select) and selector(::picker(select)) {
    .select-input,
    .select-input::picker(select) {
      appearance: base-select;
    }

    .select-input::picker-icon { display: none; }

    .select-input::picker(select) {
      box-sizing: border-box;
      min-inline-size: anchor-size(width);
      margin-block: 6px;
      padding: 0;
      scrollbar-width: none;
      border: 1px solid var(--control-border);
      border-radius: var(--control-radius);
      background: var(--control-surface);
      color: var(--control-text);
      box-shadow: 0 8px 24px #0004;
    }

    .select-input option {
      min-height: 40px;
      align-items: center;
      padding: 8px 12px;
      font-size: 14px;
    }

    .select-input option:checked {
      background: var(--nav-active);
      color: var(--nav-accent);
    }

    .select-input option:is(:hover, :focus-visible) {
      background: #284458;
    }

    @media (prefers-reduced-motion: no-preference) {
      .select-input::picker(select) {
        opacity: 0;
        interpolate-size: allow-keywords;
        block-size: 0;
        transition: opacity var(--motion-standard), block-size var(--motion-standard) var(--ease-arrive),
          display var(--motion-standard) allow-discrete, overlay var(--motion-standard) allow-discrete;
      }

      .select-input:open::picker(select) {
        opacity: 1;
        block-size: auto;
      }

      @starting-style {
        .select-input:open::picker(select) {
          opacity: 0;
          block-size: 0;
        }
      }
    }
  }
}
</style>
