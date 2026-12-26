<script setup>
import { computed } from 'vue';
import AttachmentEffects from './AttachmentEffects.vue';
import SourceLink from './SourceLink.vue';
import { stats } from '../data/catalog.js';
import measurements from '../data/weapon-measurements.json';

const props = defineProps({
  weapon: { type: Object, required: true },
  attachments: { type: Array, default: () => [] }
});
const measurement = computed(() => measurements[props.weapon.id]);
const title = computed(() => measurement.value && props.attachments.length
  ? 'Estadísticas con accesorios'
  : 'Estadísticas base');
</script>

<template>
  <section class="min-w-0" :aria-label="title">
    <div class="flex flex-wrap items-baseline justify-between gap-x-2" :class="attachments.length ? 'mb-1.5' : 'mb-3'">
      <h3 class="text-sm font-semibold min-[1000px]:text-base min-[1300px]:text-xl">{{ title }}</h3>
      <span v-if="!measurement" class="text-xs text-(--control-muted)">0–100</span>
      <slot />
    </div>
    <template v-if="measurement">
      <AttachmentEffects :attachments="attachments" :base-stats="measurement.baseStats" />
      <SourceLink :url="measurement.source.url" compact>Mediciones del parche {{ measurement.source.patch }}</SourceLink>
    </template>
    <template v-else>
      <ul class="stat-list mb-2 grid gap-[13px]" role="list">
        <li v-for="([key, label], index) in Object.entries(stats)" :key="key"
          class="grid grid-cols-[1fr_auto] items-baseline gap-x-2 gap-y-[5px] text-sm">
          <span>{{ label }}</span><b class="tabular-nums">{{ weapon.stats[key] }}</b>
          <span data-stat-track class="col-span-full h-2 overflow-hidden rounded-sm bg-(--control-border)" aria-hidden="true">
            <span class="stat-fill block h-full rounded-[inherit] bg-(--nav-accent)"
              :style="{ width: `${weapon.stats[key]}%`, '--stat-delay': `${index * 24}ms` }"></span>
          </span>
        </li>
      </ul>
      <SourceLink :url="`https://www.gamesatlas.com/cod-modern-warfare/weapons/${weapon.id}`" compact>Estadísticas en GamesAtlas</SourceLink>
    </template>
  </section>
</template>

<style scoped>
@container class-panel (height > 600px) and (width > 740px) {
  .stat-list { gap: 2rem; }
  .stat-list li { font-size: 1rem; row-gap: 0.5rem; }
  .stat-list [data-stat-track] { height: 0.625rem; }
}

@container class-panel (height < 400px) or (width < 740px) {
  .stat-list { margin-block: 0.5rem 0; gap: 0.375rem; }
  .stat-list li { font-size: 0.8125rem; row-gap: 0.125rem; }
}
</style>
