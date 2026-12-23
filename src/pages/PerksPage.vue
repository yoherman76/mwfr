<script setup>
import { onMounted, ref } from 'vue';
import CamoBanner from '../components/CamoBanner.vue';
import PerkSlots from '../components/PerkSlots.vue';
import SiteIcon from '../components/SiteIcon.vue';
import SourceLink from '../components/SourceLink.vue';
import { perkClasses, perksSource } from '../data/guides.js';
import { revealOnScroll } from '../site.js';

const directory = ref(null);
onMounted(() => revealOnScroll(directory.value));
</script>

<template>
  <main id="contenido" tabindex="-1" class="guide">
    <CamoBanner class="guide-heading">
      <div class="frame section-heading">
        <h1 id="perks-title" class="display-title">Ventajas</h1>
        <p class="heading-copy">Combinaciones de tres ventajas para distintos roles del multijugador.</p>
      </div>
    </CamoBanner>
    <div id="perks-list" ref="directory" class="frame">
      <details v-for="perks in perkClasses" :key="perks.name" class="perk-entry group border-t border-black last:border-b">
        <summary class="grid list-none grid-cols-[minmax(0,1fr)_minmax(0,1fr)_24px] items-center gap-4 py-[21px] [&::-webkit-details-marker]:hidden max-[650px]:grid-cols-[minmax(0,1fr)_22px] max-[650px]:gap-x-2.5 max-[650px]:gap-y-1">
          <strong class="text-[clamp(18px,3vw,36px)] tracking-[-.05em]">{{ perks.name }}</strong>
          <span class="text-[13px] text-muted max-[650px]:row-start-2">{{ perks.perks.join(' / ') }}</span>
          <SiteIcon name="expand" class="place-self-center text-[22px] max-[650px]:col-start-2 max-[650px]:row-span-2 max-[650px]:row-start-1" />
        </summary>
        <div class="max-w-[56ch] pb-[23px] text-[15px] leading-normal">
          <p>{{ perks.description }}</p>
          <PerkSlots :perks="perks" descriptions />
          <SourceLink :url="perksSource" class="mt-[13px] underline underline-offset-[3px]">Referencia de ventajas</SourceLink>
        </div>
      </details>
    </div>
  </main>
</template>
