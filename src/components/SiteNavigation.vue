<script setup>
defineProps({ page: String });

const base = import.meta.env.BASE_URL;
const links = { arsenal: 'Arsenal', clases: 'Clases', ventajas: 'Ventajas', mapas: 'Mapas' };
</script>

<template>
  <nav class="camo-rail rail fixed inset-x-0 bottom-0 z-3 border-t border-[#444] bg-black text-white" aria-label="Navegación principal">
    <div class="frame flex h-[calc(var(--rail)-1px)] items-center justify-between gap-3 max-[650px]:gap-2">
      <a class="flex shrink-0 items-center gap-[9px] text-[13px] tracking-[-.025em] max-[650px]:gap-[5px] max-[650px]:text-xs" :href="base" aria-label="Archivo MW19, inicio">
        <img :src="`${base}emblema.svg`" class="max-[650px]:size-[18px]" width="23" height="23" alt="">
        <span class="max-[375px]:hidden">Archivo <b class="max-[650px]:hidden">MW19</b></span>
      </a>
      <div class="flex items-center gap-[clamp(12px,3vw,44px)] text-[13px] max-[650px]:gap-[clamp(10px,3vw,22px)] max-[650px]:text-xs max-[375px]:gap-[13px]">
        <a v-for="(label, id) in links" :key="id" :href="`${base}${id}/`" :aria-current="id === page ? 'page' : undefined"
          class="grid h-11 place-items-center font-semibold text-white underline-offset-[5px] hover:underline focus-visible:underline aria-[current=page]:font-bold aria-[current=page]:text-acid">{{ label }}</a>
      </div>
    </div>
  </nav>
</template>
