<script setup>
import { onMounted, ref } from 'vue';
import CamoBanner from '../components/CamoBanner.vue';
import SiteIcon from '../components/SiteIcon.vue';
import { drawPixelField } from '../pixel-field.js';
import { snapCover } from '../cover-motion.js';

const emit = defineEmits(['navigation']);
const cover = ref(null);
const canvas = ref(null);
const base = import.meta.env.BASE_URL;
const sections = [
  ['arsenal', 'Arsenal', 'Compara seis estadísticas de 63 armas.'],
  ['clases', 'Clases', 'Configuraciones del Armero para distintos estilos de juego.'],
  ['ventajas', 'Ventajas', 'Efectos de las ventajas y las mejoras de campo.'],
  ['mapas', 'Mapas', 'Planos tácticos originales y zonas del multijugador.']
];

onMounted(() => {
  const visibility = new IntersectionObserver(([entry]) => {
    emit('navigation', entry.intersectionRatio <= 0.6);
  }, { threshold: 0.6 });
  visibility.observe(cover.value);
  snapCover(cover.value);
  drawPixelField(canvas.value);
});
</script>

<template>
  <header id="inicio" ref="cover" class="camo-cover relative isolate grid min-h-dvh snap-start snap-always place-items-center overflow-hidden bg-black text-white" aria-label="Archivo de Modern Warfare (2019)">
    <canvas ref="canvas" class="opening-canvas absolute inset-0 -z-1 size-full" aria-hidden="true"></canvas>
    <a class="opening-emblem group grid justify-items-center gap-[clamp(6px,1.4dvh,18px)] text-[clamp(21px,2.3vw,36px)] font-[550] tracking-[-.055em] [text-shadow:0_1px_9px_black]" href="#contenido" aria-label="Explorar Archivo MW19">
      <img :src="`${base}emblema.svg`" class="h-auto w-[min(52vw,32dvh,320px)] motion-safe:transition-[scale] motion-safe:duration-[390ms] motion-safe:ease-arrive motion-safe:group-hover:scale-106 motion-safe:group-focus-visible:scale-106" width="284" height="268" alt="" fetchpriority="high">
      <span>Archivo <b class="font-[820] text-(--nav-accent)">MW19</b></span>
    </a>
    <a class="explore absolute bottom-[max(5dvh,env(safe-area-inset-bottom))] flex min-h-12 items-center gap-[18px] rounded-full bg-(--nav-accent) pr-5 pl-6 text-[15px] font-[650] tracking-[-.025em] text-black hover:bg-white focus-visible:bg-white focus-visible:outline-white focus-visible:outline-offset-[6px]" href="#contenido">
      Explorar <SiteIcon name="down" class="text-xl" />
    </a>
  </header>

  <main id="contenido" tabindex="-1" class="flex min-h-dvh snap-start snap-always flex-col justify-center pt-[clamp(28px,5dvh,72px)] pb-[calc(var(--rail)+clamp(28px,5dvh,72px))]">
    <CamoBanner class="py-[clamp(26px,5dvh,60px)] text-black">
      <div class="frame section-heading">
        <div>
          <p class="mb-[15px] text-sm font-[650] max-[650px]:mb-2.5">Modern Warfare (2019)</p>
          <h1 class="display-title max-[650px]:text-[min(14vw,80px)]">El archivo.</h1>
        </div>
        <p class="heading-copy">Consulta las estadísticas, las clases y los mapas del multijugador de Modern Warfare.</p>
      </div>
    </CamoBanner>

    <div class="frame" aria-label="Secciones del archivo">
      <a v-for="([id, label, description], index) in sections" :key="id" :href="`${base}${id}/`"
        :style="{ '--start': `${24 + 8 * index}dvh` }"
        class="overview-link nav-tab active-surface-hover group grid grid-cols-[minmax(0,.8fr)_minmax(0,1fr)_auto] items-center gap-5 py-[18px] motion-safe:transition-colors motion-safe:duration-[390ms] motion-safe:ease-arrive max-[650px]:grid-cols-[minmax(0,1fr)_auto] max-[650px]:gap-x-4 max-[650px]:gap-y-[5px]">
        <h2 class="wrap-anywhere text-[clamp(26px,4vw,60px)] leading-none font-bold tracking-[-.055em] motion-safe:transition-[translate] motion-safe:duration-[390ms] motion-safe:ease-arrive motion-safe:group-hover:translate-x-3 motion-safe:group-focus-visible:translate-x-3">{{ label }}</h2>
        <p class="max-w-[38ch] leading-[1.4] font-normal text-(--control-muted) group-hover:text-(--control-text) group-focus-visible:text-(--control-text) max-[650px]:row-start-2 max-[650px]:text-sm">{{ description }}</p>
        <span class="grid aspect-square w-[clamp(36px,3.5vw,50px)] place-items-center rounded-full border text-[clamp(18px,2vw,28px)] group-hover:bg-(--nav-accent) group-hover:text-black group-focus-visible:bg-(--nav-accent) group-focus-visible:text-black motion-safe:float-arrow max-[650px]:col-start-2 max-[650px]:row-span-2 max-[650px]:row-start-1">
          <SiteIcon name="arrow" />
        </span>
      </a>
    </div>
  </main>
</template>
