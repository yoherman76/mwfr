<script setup>
import { useId } from 'vue';
import SiteIcon from './SiteIcon.vue';
import WeaponImage from './WeaponImage.vue';
import WeaponStats from './WeaponStats.vue';
import { families, weaponSlots } from '../data/catalog.js';

defineProps({ weapon: { type: Object, required: true } });
defineEmits(['open-class']);

const titleId = useId();
</script>

<template>
  <section class="arsenal-preview is-changing-view relative isolate grid min-h-[min(420px,calc(100dvh-var(--rail)-24px))] min-w-0 content-between gap-[clamp(28px,12dvh,96px)] min-[800px]:min-h-(--workspace-height) min-[800px]:gap-3"
    :aria-labelledby="titleId">
    <WeaponImage :weapon="weapon" detail class="arsenal-preview__image pointer-events-none absolute -z-1 object-contain" />
    <div class="flex flex-wrap items-start justify-between gap-x-5 gap-y-1 px-2 py-2 sm:px-4">
      <div>
        <p class="mb-1 text-xs text-[#b8c5cf]">{{ families[weapon.family] }} · {{ weaponSlots[weapon.slot] }}</p>
        <h2 :id="titleId" aria-live="polite" class="arsenal-preview__title wrap-anywhere text-[clamp(28px,4vw,48px)] leading-none font-bold tracking-[-.05em]">{{ weapon.name }}</h2>
      </div>
      <a :href="`#arma/${weapon.id}/clase`" class="inline-flex min-h-11 items-center gap-2 text-sm text-[#a6eaff] hover:underline"
        @click="$emit('open-class', $event)">Clase recomendada <SiteIcon name="arrow" /></a>
    </div>
    <div class="arsenal-preview__stats border border-white/25 bg-[#0b1118]/90 px-3 py-2.5">
      <h3 class="mb-2 flex items-baseline justify-between gap-2 border-b border-white/20 pb-1.5 text-sm font-semibold">
        Estadísticas base <span class="text-xs font-normal text-[#b8c5cf]">0–100</span>
      </h3>
      <WeaponStats :weapon="weapon" inline />
    </div>
  </section>
</template>

<style scoped>
.arsenal-preview {
  --preview-inset: 8px;
  overflow: clip;
}

.arsenal-preview__image {
  top: 42%;
  inset-inline-start: var(--preview-inset);
  width: calc(100% - var(--preview-inset) * 2);
  height: auto;
  translate: 0 -50%;
  filter: brightness(.83);
  mask-image: radial-gradient(ellipse 63% 66% at 50% 49%, #000 57%, #000d 68%, transparent 91%);
}

.arsenal-preview__stats {
  width: min(360px, calc(100% - var(--preview-inset) * 2));
  margin: var(--preview-inset);
}

.arsenal-preview__title {
  text-shadow: 0 2px 10px #10151b, 0 1px 3px #10151b;
}

@media (min-width: 640px) {
  .arsenal-preview {
    --preview-inset: 16px;
  }
}

@media (min-width: 800px) {
  .arsenal-preview__image {
    top: auto;
    bottom: var(--preview-inset);
    width: min(
      calc(100% - var(--preview-inset) * 2),
      calc((var(--workspace-height, 420px) - var(--preview-inset) * 2) * 900 / 506)
    );
    translate: none;
  }
}
</style>
