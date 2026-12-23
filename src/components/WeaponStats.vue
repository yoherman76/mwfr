<script setup>
import SourceLink from './SourceLink.vue';
import { stats } from '../data/catalog.js';

defineProps({
  weapon: { type: Object, required: true },
  inline: Boolean
});
</script>

<template>
  <ul :class="inline ? 'is-visible grid gap-1.5' : 'mt-[15px] mb-2 grid gap-[13px]'" role="list">
    <li v-for="([key, label], index) in Object.entries(stats)" :key="key" class="grid gap-x-2 gap-y-[5px]"
      :class="inline ? 'grid-cols-[58px_minmax(0,1fr)_26px] items-center text-xs' : 'grid-cols-[1fr_auto] items-baseline text-sm'">
      <span>{{ label }}</span><b class="tabular-nums" :class="inline ? 'col-start-3 row-start-1 text-right' : ''">{{ weapon.stats[key] }}</b>
      <span data-stat-track class="overflow-hidden" :class="inline ? 'col-start-2 row-start-1 h-[3px] bg-white/25' : 'col-span-full h-2 rounded-sm bg-[#e6e6e6]'" aria-hidden="true">
        <span class="stat-fill block h-full rounded-[inherit]" :class="inline ? 'bg-[#8be6ff]' : 'bg-black'"
          :style="{ width: `${weapon.stats[key]}%`, '--stat-delay': `${index * 24}ms` }"></span>
      </span>
    </li>
  </ul>
  <SourceLink :url="`https://www.gamesatlas.com/cod-modern-warfare/weapons/${weapon.id}`" compact>Estadísticas en GamesAtlas</SourceLink>
</template>
