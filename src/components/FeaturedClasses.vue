<script setup>
import { onMounted, ref } from 'vue';
import SiteIcon from './SiteIcon.vue';
import WeaponImage from './WeaponImage.vue';
import { families, featured, weaponById } from '../data/catalog.js';
import { revealOnScroll } from '../site.js';

defineEmits(['open-class']);

const base = import.meta.env.BASE_URL;
const podium = [
  { camo: 'damasco', label: 'Damasco' },
  { camo: 'platino', label: 'Platino' },
  { camo: 'oro', label: 'Oro' }
];

const featuredList = ref(null);
onMounted(() => revealOnScroll(featuredList.value));
</script>

<template>
  <section id="clases-destacadas" data-scroll-section class="camo-showcase flex flex-col justify-center bg-black py-[clamp(18px,3.5dvh,36px)] text-white [@media(max-height:650px)]:py-3" aria-labelledby="classes-title">
    <div class="frame">
      <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-white/40 pt-3">
        <h2 id="classes-title" class="text-[clamp(23px,3vw,42px)] leading-[.98] font-bold tracking-[-.06em]">Clases destacadas</h2>
        <a class="inline-flex w-fit items-center gap-[9px] text-[13px] font-[620] hover:underline hover:underline-offset-4" :href="`${base}arsenal/`">
          Ver todas las armas <SiteIcon name="arrow" class="text-base" />
        </a>
      </div>
      <div id="featured-list" ref="featuredList" class="grid grid-cols-3 gap-[clamp(12px,2vw,28px)] max-[650px]:mx-auto max-[650px]:max-w-[420px] max-[650px]:auto-cols-[100%] max-[650px]:grid-flow-col max-[650px]:grid-cols-none max-[650px]:snap-x max-[650px]:snap-mandatory max-[650px]:overflow-x-auto">
        <a v-for="({ id, role }, index) in featured" :key="id" :href="`#arma/${id}/clase`"
          :data-camo="podium[index]?.camo" @click="$emit('open-class', $event)"
          class="camo-exhibit group grid min-w-0 grid-rows-[auto_1fr_auto] gap-2.5 rounded-[clamp(18px,2vw,28px)] p-[clamp(14px,1.5vw,22px)] focus-visible:outline-none max-[650px]:snap-start">
          <span class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs font-[640]">
            {{ families[weaponById.get(id).family] }}
            <span v-if="podium[index]" class="rounded-full border border-white/35 bg-black/75 px-2.5 py-1 text-white">{{ index + 1 }}.º {{ podium[index].label }}</span>
          </span>
          <WeaponImage :weapon="weaponById.get(id)"
            class="aspect-video h-auto w-[86%] max-w-[max(180px,54dvh)] place-self-center rounded-[9px] object-contain grayscale motion-safe:transition-[scale,filter] motion-safe:duration-[390ms,230ms] motion-safe:ease-arrive motion-safe:group-hover:scale-103 motion-safe:group-hover:grayscale-0" />
          <span class="flex items-end justify-between gap-2.5">
            <span>
              <strong class="block wrap-anywhere text-[clamp(22px,3vw,42px)] leading-none tracking-[-.06em]">{{ weaponById.get(id).name }}</strong>
              <small class="mt-[7px] block text-xs">{{ role }}</small>
            </span>
            <span class="grid size-9 shrink-0 place-items-center rounded-full border text-[17px] group-hover:bg-white group-hover:text-black group-focus-visible:bg-(--nav-accent) group-focus-visible:text-black forced-colors:group-focus-visible:outline-2 motion-safe:float-arrow">
              <SiteIcon name="arrow" />
            </span>
          </span>
        </a>
      </div>
    </div>
  </section>
</template>
