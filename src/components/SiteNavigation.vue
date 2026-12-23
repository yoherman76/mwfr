<script setup>
import NavigationButton from './NavigationButton.vue';

defineProps({ page: String });

const base = import.meta.env.BASE_URL;
const links = { arsenal: 'Arsenal', clases: 'Clases', ventajas: 'Ventajas', mapas: 'Mapas' };
</script>

<template>
  <nav class="camo-rail rail fixed inset-x-0 bottom-0 z-3 border-t border-(--control-border) bg-black text-white" aria-label="Navegación principal">
    <div class="frame grid h-[calc(var(--rail)-1px)] grid-cols-[auto_minmax(0,560px)] justify-between navigation-gap">
      <NavigationButton class="flex items-center justify-center gap-[9px] px-3 text-[13px] whitespace-nowrap tracking-[-.025em] max-[650px]:gap-[5px] max-[650px]:px-2 max-[650px]:text-xs"
        :href="base" :aria-current="page === 'inicio' ? 'page' : undefined" aria-label="Archivo MW19, inicio">
        <img :src="`${base}emblema.svg`" class="w-[23px] shrink-0 max-[650px]:w-[18px]" width="284" height="268" alt="">
        <span class="max-[375px]:hidden">Archivo <b class="max-[650px]:hidden">MW19</b></span>
      </NavigationButton>
      <div class="grid grid-cols-4 navigation-gap text-[13px] max-[650px]:text-[clamp(10px,2.9vw,12px)]">
        <NavigationButton v-for="(label, id) in links" :key="id" :href="`${base}${id}/`" :aria-current="id === page ? 'page' : undefined"
          class="grid place-items-center font-semibold">{{ label }}</NavigationButton>
      </div>
    </div>
  </nav>
</template>
