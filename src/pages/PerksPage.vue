<script setup>
import { onMounted, ref } from 'vue';
import perksCamo from '../assets/camuflajes/originales/primera-tanda/damasco-negro-con-lineas-iridiscentes.png';
import CamoBanner from '../components/CamoBanner.vue';
import DisclosurePanel from '../components/DisclosurePanel.vue';
import PerkSlots from '../components/PerkSlots.vue';
import SourceLink from '../components/SourceLink.vue';
import { perkClasses, perksSource } from '../data/guides.js';
import { revealOnScroll } from '../site.js';

const directory = ref(null);
onMounted(() => revealOnScroll(directory.value));
</script>

<template>
  <main id="contenido" tabindex="-1" class="guide">
    <CamoBanner :image="perksCamo" dark class="guide-heading">
      <div class="frame section-heading">
        <h1 id="perks-title" class="display-title">Ventajas</h1>
        <p class="heading-copy">Combinaciones de tres ventajas para distintos roles del multijugador.</p>
      </div>
    </CamoBanner>
    <div id="perks-list" ref="directory" class="frame" data-scroll-section>
      <DisclosurePanel v-for="perks in perkClasses" :key="perks.name" data-scroll-section class="border-t border-(--control-border) last:border-b">
        <template #summary>
          <span class="grid items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-2">
            <strong class="text-[clamp(18px,3vw,36px)] tracking-[-.05em]">{{ perks.name }}</strong>
            <span class="text-[13px] text-(--control-muted)">{{ perks.perks.join(' / ') }}</span>
          </span>
        </template>
        <div class="max-w-[56ch] px-2 pt-2 pb-[23px] text-[15px] leading-normal">
          <p>{{ perks.description }}</p>
          <PerkSlots :perks="perks" descriptions />
          <SourceLink :url="perksSource" class="mt-[13px] underline underline-offset-[3px]">Referencia de ventajas</SourceLink>
        </div>
      </DisclosurePanel>
    </div>
  </main>
</template>
