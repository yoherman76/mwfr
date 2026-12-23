<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import SiteNavigation from './components/SiteNavigation.vue';
import { settleSectionScroll } from './site.js';

const props = defineProps({
  page: { type: String, required: true },
  view: { type: Object, required: true }
});

const showNavigation = ref(false);
let stopSectionScroll;

onMounted(() => {
  if (['clases', 'ventajas', 'mapas'].includes(props.page)) stopSectionScroll = settleSectionScroll();
});
onBeforeUnmount(() => stopSectionScroll?.());
</script>

<template>
  <a class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20 focus:bg-white focus:p-3 focus:text-black" href="#contenido">Saltar al contenido</a>
  <component v-if="page === 'inicio'" :is="view" @navigation="showNavigation = $event" />
  <component v-else-if="page === 'arsenal' || page === 'clases'" :is="view" :classes-page="page === 'clases'" />
  <component v-else :is="view" />
  <SiteNavigation v-show="page !== 'inicio' || showNavigation" :page="page" />
</template>
