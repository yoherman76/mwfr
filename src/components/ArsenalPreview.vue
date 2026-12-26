<script setup>
import { useId } from 'vue';
import SiteIcon from './SiteIcon.vue';
import WeaponPhoto from './WeaponPhoto.vue';
import WeaponStats from './WeaponStats.vue';
import { families, weaponSlots } from '../data/catalog.js';

defineProps({ weapon: { type: Object, required: true } });
defineEmits(['open-class']);

const titleId = useId();
</script>

<template>
  <section class="arsenal-preview is-changing-view grid min-w-0 content-start gap-3" :aria-labelledby="titleId">
    <header class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-1">
      <div class="min-w-0">
        <p class="mb-1.5 text-sm text-(--control-muted)">{{ families[weapon.family] }} · {{ weaponSlots[weapon.slot] }}</p>
        <h2 :id="titleId" aria-live="polite" class="arsenal-preview__title wrap-anywhere text-[clamp(34px,5vw,68px)] leading-none font-bold tracking-[-.05em]">{{ weapon.name }}</h2>
      </div>
      <a :href="`#arma/${weapon.id}/clase`"
        class="inline-flex min-h-11 items-center gap-3 rounded-(--control-radius) border border-(--control-border) bg-(--control-surface) px-4 text-sm font-semibold text-(--nav-accent) hover:border-(--nav-accent) hover:bg-(--nav-active) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nav-accent)"
        @click="$emit('open-class', $event)">Clase recomendada <SiteIcon name="arrow" /></a>
    </header>
    <div class="arsenal-preview__stage grid place-items-center">
      <WeaponPhoto :weapon="weapon" :aspect-ratio="2" panorama blend-surface class="relative w-full min-[741px]:w-[min(100cqw,200cqh)]" />
    </div>
    <WeaponStats :weapon="weapon" class="arsenal-preview__stats is-visible" />
  </section>
</template>

<style scoped>
@media (min-width: 741px) {
  .arsenal-preview {
    container: class-panel / size;
    height: var(--workspace-height, clamp(320px, 60dvh, 600px));
    grid-template-columns: minmax(0, 1.75fr) minmax(232px, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    column-gap: clamp(16px, 2vw, 32px);
  }

  .arsenal-preview__stage { container-type: size; }

  .arsenal-preview__stats {
    grid-column: 2;
    grid-row: 1 / -1;
    align-self: center;
  }
}
</style>
