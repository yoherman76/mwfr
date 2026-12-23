<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import mapsCamo from '../assets/camuflajes/web/oro-envejecido-claro.webp';
import CamoBanner from '../components/CamoBanner.vue';
import DisclosurePanel from '../components/DisclosurePanel.vue';
import MapFigure from '../components/MapFigure.vue';
import MapLegend from '../components/MapLegend.vue';
import MapSources from '../components/MapSources.vue';
import NavigationButton from '../components/NavigationButton.vue';
import SearchField from '../components/SearchField.vue';
import SelectButton from '../components/SelectButton.vue';
import SiteIcon from '../components/SiteIcon.vue';
import SourceLink from '../components/SourceLink.vue';
import maps from '../data/maps.json';
import { searchKey } from '../site.js';

const modes = { standard: 'Multijugador', gunfight: 'Tiroteo', ground: 'Guerra terrestre', night: 'Nocturnos' };
const modeOptions = { '': 'Todos los modos', ...modes };
const mapById = new Map(maps.map((map) => [map.id, map]));
const rowHeight = 44;
const paginationHeight = 52;
const query = ref('');
const mode = ref('');
const map = ref(null);
const view = ref('tactical');
const changingView = ref(false);
const directoryHeader = ref(null);
const directoryToolbar = ref(null);
const directorySpace = ref(300);
const directoryGap = ref(0);
const columns = ref(1);
const page = ref(1);
const article = ref(null);
const heading = ref(null);
const imageDialog = ref(null);
const enlargedMap = ref(null);
let imageOpener;
let directoryObserver;
const views = computed(() => ({
  tactical: 'Mapa táctico',
  ...(map.value?.zonesImage ? { zones: 'Puntos de interés' } : {}),
  ...(map.value?.rotations?.length ? { hardpoint: 'Punto caliente' } : {})
}));
const currentImage = computed(() => view.value === 'zones' ? map.value?.zonesImage : map.value?.tacticalImage);
const usesTacticalImage = computed(() => map.value?.rotations?.some((rotation) => !rotation.image && rotation.markers));

function rotationImage(rotation) {
  return rotation.image ?? (rotation.markers ? map.value.tacticalImage : undefined);
}
const filtered = computed(() => maps.filter((item) =>
  (!mode.value || item.modes.includes(mode.value)) && searchKey(item.name).includes(searchKey(query.value))
));
const pageSize = computed(() => {
  const rowPitch = rowHeight + directoryGap.value;
  const space = directorySpace.value + directoryGap.value;
  const rows = Math.max(1, Math.floor(space / rowPitch));
  if (filtered.value.length <= rows * columns.value) return rows * columns.value;
  const rowsWithPagination = Math.max(1, Math.floor((space - paginationHeight) / rowPitch));
  return rowsWithPagination * columns.value;
});
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)));
const visibleMaps = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

watch([query, mode], () => { page.value = 1; });
watch(pageCount, (count) => { page.value = Math.min(page.value, count); });

async function enlargeMap(image, opener, markers) {
  enlargedMap.value = { image, markers };
  imageOpener = opener;
  await nextTick();
  if (!imageDialog.value.open) imageDialog.value.showModal();
}

function restoreImageFocus() {
  enlargedMap.value = null;
  imageOpener?.focus({ preventScroll: true });
  imageOpener = undefined;
}

async function openMapFromUrl() {
  const hash = location.hash;
  const selected = mapById.get(hash.slice(1)) ?? null;
  if (selected?.id !== map.value?.id) {
    if (imageDialog.value.open) imageDialog.value.close();
    map.value = selected;
    view.value = 'tactical';
    changingView.value = false;
  }
  if (selected) {
    const index = filtered.value.findIndex(({ id }) => id === selected.id);
    if (index >= 0) page.value = Math.floor(index / pageSize.value) + 1;
    await nextTick();
    if (hash === location.hash) scrollToMap();
  }
}

function scrollToMap() {
  if (!map.value || !article.value) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  heading.value?.focus({ preventScroll: true });
  article.value.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
}

function toggleMap(event, id) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (id === map.value?.id) {
    event.currentTarget.focus({ preventScroll: true });
    history.pushState(null, '', location.pathname + location.search);
  } else {
    history.pushState(null, '', `#${id}`);
  }
  openMapFromUrl();
}

function resizeDirectory() {
  const rootStyle = getComputedStyle(document.documentElement);
  const railHeight = parseFloat(rootStyle.getPropertyValue('--rail'));
  directoryGap.value = parseFloat(rootStyle.getPropertyValue('--nav-gap'));
  const toolbar = directoryToolbar.value.getBoundingClientRect();
  const columnGap = directoryGap.value;
  const minColumnWidth = 180;
  columns.value = Math.max(1, Math.floor((toolbar.width + columnGap) / (minColumnWidth + columnGap)));
  directorySpace.value = window.innerHeight - toolbar.bottom - scrollY - railHeight - 12;
}

onMounted(() => {
  resizeDirectory();
  directoryObserver = new ResizeObserver(resizeDirectory);
  directoryObserver.observe(directoryHeader.value);
  window.addEventListener('resize', resizeDirectory);
  openMapFromUrl();
  window.addEventListener('hashchange', openMapFromUrl);
});
onBeforeUnmount(() => {
  directoryObserver.disconnect();
  window.removeEventListener('resize', resizeDirectory);
  window.removeEventListener('hashchange', openMapFromUrl);
});
</script>

<template>
  <main id="contenido" tabindex="-1" class="maps-guide">
    <div ref="directoryHeader">
      <CamoBanner :image="mapsCamo" dark class="guide-heading">
        <div class="frame section-heading">
          <h1 class="display-title">Mapas</h1>
          <p class="heading-copy">Explora el multijugador, Tiroteo y Guerra terrestre de Modern Warfare (2019).</p>
        </div>
      </CamoBanner>
      <div ref="directoryToolbar" class="frame flex flex-wrap items-center gap-x-[18px] gap-y-2 border-t border-(--control-border) py-[15px] [@media(max-height:500px)]:py-2">
        <SearchField id="map-search" v-model="query" label="Buscar un mapa" placeholder="Buscar un mapa" />
        <SelectButton id="map-mode" v-model="mode" label="Filtrar por modo" :options="modeOptions" />
        <p id="map-count" class="ml-auto shrink-0 text-[13px] text-(--control-muted)" role="status">{{ filtered.length === 1 ? '1 mapa' : `${filtered.length} mapas` }}</p>
      </div>
    </div>

    <nav v-if="filtered.length" id="map-directory" aria-label="Índice de mapas"
      class="frame grid navigation-gap"
      :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: `${rowHeight}px` }">
      <NavigationButton v-for="({ id, name }) in visibleMaps" :key="id" :href="`#${id}`"
        :aria-current="id === map?.id ? 'location' : undefined" :aria-expanded="id === map?.id" @click="toggleMap($event, id)"
        class="flex min-w-0 items-center justify-between gap-2 px-2 text-sm leading-tight font-[640]">
        <span>{{ name }}</span>
        <SiteIcon name="chevron" :class="{ 'rotate-180': id === map?.id }" class="motion-safe:transition-transform" />
      </NavigationButton>
    </nav>
    <nav v-if="pageCount > 1" aria-label="Páginas del índice de mapas" class="frame mt-2 flex h-11 items-center justify-between navigation-gap text-sm">
      <NavigationButton class="h-full px-3 font-semibold disabled:cursor-default disabled:opacity-40"
        :disabled="page === 1" @click="page--">Anterior</NavigationButton>
      <p class="text-center text-(--control-muted) tabular-nums" aria-live="polite">{{ page }} de {{ pageCount }}</p>
      <NavigationButton class="h-full px-3 font-semibold disabled:cursor-default disabled:opacity-40"
        :disabled="page === pageCount" @click="page++">Siguiente</NavigationButton>
    </nav>

    <Transition name="map-fold">
      <div v-if="map" id="map-list" class="frame grid grid-rows-[1fr]">
        <div class="min-h-0">
          <article :id="map.id" :key="map.id" ref="article" :aria-labelledby="`${map.id}-title`" data-scroll-section
            class="mt-3 grid min-h-[calc(100dvh-var(--rail))] grid-cols-[minmax(0,.6fr)_minmax(0,1.6fr)] content-start items-start gap-[clamp(12px,2.4vw,34px)] border-y border-(--control-border) py-3 max-[650px]:grid-cols-1">
            <div>
              <h2 :id="`${map.id}-title`" ref="heading" tabindex="-1" class="wrap-anywhere text-[clamp(27px,4.4vw,64px)] leading-none font-[790] tracking-[-.055em]">{{ map.name }}</h2>
              <p class="mt-1.5 text-[13px] font-[650] text-(--control-muted)">{{ map.modes.map((key) => modes[key]).join(' / ') }}</p>
              <p class="mt-2 max-w-[40ch] leading-snug max-[650px]:text-sm">{{ map.description }}</p>
              <div class="mt-3 flex flex-wrap gap-x-4 gap-y-2 [&>a]:text-xs">
                <template v-if="view === 'hardpoint'">
                  <MapSources v-if="usesTacticalImage" :map="map" />
                  <template v-for="rotation in map.rotations" :key="rotation.title ?? rotation.source">
                    <SourceLink :url="rotation.source">
                      {{ rotation.image ? 'Fuente del plano y la rotación' : 'Fuente de la rotación' }}{{ rotation.title ? ` · ${rotation.title}` : '' }}
                    </SourceLink>
                    <SourceLink v-if="rotationImage(rotation)" :url="rotationImage(rotation).url">
                      Ver imagen original{{ rotation.title ? ` · ${rotation.title}` : '' }}
                    </SourceLink>
                  </template>
                </template>
                <template v-else>
                  <MapSources :map="map" />
                  <SourceLink v-if="currentImage" :url="currentImage.url">Ver imagen original</SourceLink>
                  <SourceLink v-if="view === 'tactical' && map.alternateLayout" :url="map.alternateLayout.url">Ver segundo plano original</SourceLink>
                </template>
              </div>
              <MapLegend v-if="view === 'zones'" title="Zonas del plano" :entries="map.zones" ordered />
              <MapLegend v-else-if="view === 'tactical' && !map.zonesImage" title="Lugares destacados" :entries="map.zones" />
            </div>
            <div>
              <fieldset v-if="map.zonesImage || map.rotations?.length" class="mb-4 flex min-w-0 flex-wrap navigation-gap sm:mb-5">
                <legend class="sr-only">Vista de {{ map.name }}</legend>
                <label v-for="(title, key) in views" :key="key" class="grid cursor-pointer">
                  <input v-model="view" class="sr-only" type="radio" :name="`${map.id}-view`" :value="key" autocomplete="off" @change="changingView = true">
                  <span class="nav-tab grid min-h-13 place-items-center px-3.5 py-1 text-center text-sm leading-tight sm:text-base">{{ title }}</span>
                </label>
              </fieldset>

              <div :key="view" :class="{ 'is-changing-view': changingView }">
                <template v-if="view === 'hardpoint'">
                  <div v-for="rotation in map.rotations" :key="rotation.title ?? rotation.source" class="not-first:mt-7 not-first:border-t not-first:border-(--control-border) not-first:pt-5">
                    <h3 v-if="rotation.title" class="mb-2.5 text-lg font-bold">{{ rotation.title }}</h3>
                    <MapFigure v-if="rotationImage(rotation)" :image="rotationImage(rotation)" :markers="rotation.markers"
                      @expand="enlargeMap(rotationImage(rotation), $event, rotation.markers)" />
                    <MapLegend title="Orden de rotación" :entries="rotation.points" ordered />
                  </div>
                </template>
                <template v-else>
                  <MapFigure :image="currentImage" @expand="enlargeMap(currentImage, $event)" />
                  <DisclosurePanel v-if="view === 'tactical' && map.alternateLayout" class="mt-4 border-t border-(--control-border)">
                    <template #summary><span class="text-sm font-semibold">Ver el segundo plano</span></template>
                    <MapFigure :image="map.alternateLayout" class="mt-2" @expand="enlargeMap(map.alternateLayout, $event)" />
                  </DisclosurePanel>
                </template>
              </div>
            </div>
          </article>
        </div>
      </div>
    </Transition>

    <dialog ref="imageDialog" aria-labelledby="map-image-title" closedby="any" @close="restoreImageFocus"
      class="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] overflow-auto rounded-xl bg-tile p-3 text-white backdrop:bg-black/80">
      <header class="mb-2 flex items-center justify-between gap-3">
        <h2 id="map-image-title" class="text-sm font-semibold">{{ enlargedMap?.image.alt }}</h2>
        <button type="button" class="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-xl hover:bg-white/20"
          aria-label="Cerrar mapa ampliado" autofocus @click="imageDialog.close()">
          <SiteIcon name="close" />
        </button>
      </header>
      <MapFigure v-if="enlargedMap" :image="enlargedMap.image" :markers="enlargedMap.markers" expanded />
    </dialog>
  </main>
</template>
