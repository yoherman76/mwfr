<script setup>
import { ref } from 'vue';
import SiteIcon from './SiteIcon.vue';
import WeaponImage from './WeaponImage.vue';
import { families } from '../data/catalog.js';
import loadouts from '../data/loadouts.json';

defineProps({
  weapons: { type: Array, required: true },
  renderVersion: { type: Number, required: true },
  revealFrom: { type: Number, required: true }
});
defineEmits(['open-class']);

const results = ref(null);
defineExpose({ focusItem: (index) => results.value.children[index]?.focus() });
</script>

<template>
  <div id="weapon-list" ref="results" class="grid grid-cols-4 gap-x-[clamp(14px,2vw,26px)] gap-y-7 max-[900px]:grid-cols-3 max-[650px]:grid-cols-2">
    <a v-for="(weapon, index) in weapons" :key="`${renderVersion}-${weapon.id}`" :href="`#arma/${weapon.id}/clase`"
      class="group block min-w-0 rounded-[17px] p-2 surface-hover focus-visible:outline-none motion-safe:transition-[background-color,translate] motion-safe:duration-[390ms] motion-safe:ease-arrive motion-safe:hover:-translate-y-[3px] motion-safe:focus-visible:-translate-y-[3px]"
      @click="$emit('open-class', $event)">
      <span class="flex items-baseline justify-between gap-[7px]">
        <strong class="min-w-0 wrap-anywhere text-[clamp(18px,2.2vw,31px)] leading-none tracking-[-.055em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[3px]">{{ weapon.name }}</strong>
        <SiteIcon name="arrow" class="group-focus-visible:text-(--nav-accent) forced-colors:group-focus-visible:outline-2 motion-safe:float-arrow" />
      </span>
      <span class="mt-1 block text-xs font-medium text-(--control-muted)">{{ families[weapon.family] }}</span>
      <WeaponImage :weapon="weapon" :class="{ 'is-new': index >= revealFrom }"
        :style="index >= revealFrom ? { '--reveal-delay': `${Math.min(index - revealFrom, 5) * 36}ms` } : undefined"
        class="mt-2.5 aspect-video h-auto w-full rounded-xl bg-tile object-cover grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-safe:transition-[scale,filter] motion-safe:duration-[390ms,230ms] motion-safe:ease-arrive motion-safe:group-hover:scale-103" />
      <span class="mt-[11px] flex flex-wrap gap-x-3.5 gap-y-1 border-t border-(--control-border) pt-[9px] text-[11px] text-(--control-muted) max-[650px]:gap-x-2">
        <template v-if="weapon.slot === 'special'">Campaña y Operaciones Especiales</template>
        <template v-else>{{ loadouts[weapon.id]?.attachments.length ? `${loadouts[weapon.id].attachments.length} accesorios` : 'Sin accesorios del Armero' }}</template>
      </span>
    </a>
  </div>
</template>
