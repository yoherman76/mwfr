<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import arsenalCamo from '../assets/camuflajes/web/oro-topografico-oscuro.webp';
import ArsenalWorkspace from '../components/ArsenalWorkspace.vue';
import CamoBanner from '../components/CamoBanner.vue';
import CategoryNavigation from '../components/CategoryNavigation.vue';
import FeaturedClasses from '../components/FeaturedClasses.vue';
import NavigationButton from '../components/NavigationButton.vue';
import SearchField from '../components/SearchField.vue';
import SelectButton from '../components/SelectButton.vue';
import WeaponClassGrid from '../components/WeaponClassGrid.vue';
import WeaponDetail from '../components/WeaponDetail.vue';
import { byName, defaultOrder, families, pageSize } from '../data/catalog.js';
import { searchKey } from '../site.js';

const props = defineProps({ classesPage: Boolean });
const catalogId = props.classesPage ? 'catalogo-clases' : 'arsenal';
const categories = { '': 'Todas', ...families };
const sortOptions = {
  featured: 'Destacadas primero',
  name: 'Nombre (A–Z)',
  damage: 'Mayor daño',
  control: 'Mayor control'
};
const categoryNavigation = ref(null);
const catalogBanner = ref(null);
const arsenalToolbar = ref(null);
const arsenalControlsHeight = ref(0);
const workspace = ref(null);
const classGrid = ref(null);
const search = ref(null);
const detail = ref(null);
const query = ref('');
const sort = ref('featured');
const family = ref('');
const visibleCount = ref(pageSize);
const revealFrom = ref(Infinity);
const renderVersion = ref(0);
const selectedId = ref('');
let controlsObserver;

const filtered = computed(() => {
  const keyword = searchKey(query.value);
  const matches = defaultOrder.filter((weapon) =>
    (!family.value || family.value === weapon.family) &&
    [weapon.name, weapon.id, families[weapon.family]].some((value) => searchKey(value).includes(keyword))
  );
  if (sort.value === 'name') matches.sort((a, b) => byName.compare(a.name, b.name));
  if (sort.value === 'damage' || sort.value === 'control') matches.sort((a, b) => b.stats[sort.value] - a.stats[sort.value]);
  return matches;
});
const visibleWeapons = computed(() =>
  props.classesPage ? filtered.value.slice(0, visibleCount.value) : filtered.value
);
const selectedWeapon = computed(() =>
  visibleWeapons.value.find(({ id }) => id === selectedId.value) ?? visibleWeapons.value[0]
);

function resetPagination(animate) {
  visibleCount.value = pageSize;
  revealFrom.value = animate ? 0 : Infinity;
  renderVersion.value++;
  workspace.value?.resetScroll();
}

watch(family, () => {
  selectedId.value = '';
  resetPagination(true);
}, { flush: 'sync' });

function clearFilters() {
  query.value = '';
  if (family.value) family.value = '';
  else resetPagination(true);
  categoryNavigation.value?.scrollToStart();
  search.value.focus();
}

async function showMore() {
  const firstNewItem = visibleCount.value;
  revealFrom.value = firstNewItem;
  visibleCount.value += pageSize;
  await nextTick();
  classGrid.value.focusItem(firstNewItem);
}

onMounted(() => {
  if (!props.classesPage) {
    const banner = catalogBanner.value.$el;
    const toolbar = arsenalToolbar.value;
    const measureControls = () => {
      arsenalControlsHeight.value = banner.offsetHeight + toolbar.offsetHeight;
    };
    measureControls();
    controlsObserver = new ResizeObserver(measureControls);
    controlsObserver.observe(banner, { box: 'border-box' });
    controlsObserver.observe(toolbar, { box: 'border-box' });
  }
  const anchor = location.hash.slice(1);
  if ([catalogId, 'clases-destacadas', 'contenido'].includes(anchor)) {
    document.getElementById(anchor)?.scrollIntoView();
  }
});

onBeforeUnmount(() => controlsObserver?.disconnect());

function openWeapon(event) {
  detail.value.followLink(event);
}
</script>

<template>
  <main id="contenido" tabindex="-1">
    <div v-if="classesPage" class="grid min-h-[calc(100dvh-var(--rail))] grid-rows-[auto_1fr]">
      <CamoBanner class="py-[clamp(20px,4dvh,42px)] text-black [@media(max-height:650px)]:py-4">
        <div class="frame section-heading">
          <h1 class="display-title text-[clamp(48px,min(7.5vw,13dvh),108px)]">Clases</h1>
          <p class="heading-copy">Configuraciones del Armero para el multijugador de Modern Warfare (2019).</p>
        </div>
      </CamoBanner>

      <FeaturedClasses @open-class="openWeapon" />
    </div>

    <section :id="catalogId" :data-scroll-section="classesPage ? '' : undefined"
      :data-scroll-trigger="classesPage ? 'category-list' : undefined"
      :class="classesPage ? 'pb-[clamp(58px,7vw,104px)]' : 'min-h-[calc(100dvh-var(--rail))] pb-5'"
      aria-labelledby="catalog-title">
      <CamoBanner ref="catalogBanner" :image="classesPage ? undefined : arsenalCamo" :dark="!classesPage"
        :class="classesPage ? 'pt-[clamp(24px,3.8vw,64px)]' : 'pt-[clamp(16px,3.8dvh,38px)]'">
        <div class="frame flex justify-between gap-4 max-[650px]:flex-col max-[650px]:items-start"
          :class="classesPage ? 'items-center' : 'items-end'">
          <h2 v-if="classesPage" id="catalog-title" class="display-title text-black">Por arma</h2>
          <h1 v-else id="catalog-title" class="text-[clamp(38px,6vw,82px)] leading-none font-[850] tracking-[-.06em] uppercase">Arsenal</h1>
          <SearchField id="weapon-search" ref="search" v-model="query"
            :label="classesPage ? 'Buscar clases por arma' : 'Buscar armas'" placeholder="Buscar un arma" @update:model-value="resetPagination(false)" />
        </div>
        <div :class="classesPage ? 'mt-[clamp(16px,2.4vw,36px)]' : 'mt-4'">
          <CategoryNavigation id="category-list" ref="categoryNavigation" v-model="family" :categories="categories"
            label="Familias de armas" :scrollable="!classesPage" />
        </div>
      </CamoBanner>
      <div class="frame">
        <div ref="arsenalToolbar" class="flex items-center justify-between gap-4 text-[13px] text-(--control-muted)" :class="classesPage ? 'mt-3 mb-[18px]' : 'py-3'">
          <p id="results-count" role="status">{{ filtered.length === 1 ? '1 arma' : `${filtered.length} armas` }}</p>
          <SelectButton id="weapon-sort" v-model="sort" label="Ordenar armas" :options="sortOptions"
            @change="resetPagination(true)" />
        </div>

        <ArsenalWorkspace v-if="!classesPage && selectedWeapon" ref="workspace" :weapons="visibleWeapons"
          :selected-weapon="selectedWeapon" :controls-height="arsenalControlsHeight" :render-version="renderVersion"
          :reveal-from="revealFrom" @select="selectedId = $event" @open-class="openWeapon" />

        <WeaponClassGrid v-if="classesPage" ref="classGrid" :weapons="visibleWeapons" :render-version="renderVersion"
          :reveal-from="revealFrom" @open-class="openWeapon" />
        <div v-if="!filtered.length" id="empty-search" class="is-changing-view pt-8 pb-5">
          <p>No hay armas que coincidan con los filtros.</p>
          <NavigationButton id="reset-search" class="mt-4 min-h-11 bg-(--control-surface) px-4 text-sm font-semibold"
            @click="clearFilters">Limpiar filtros</NavigationButton>
        </div>
        <NavigationButton v-if="classesPage && visibleCount < filtered.length" id="show-more"
          class="mx-auto mt-9 grid min-h-11 place-items-center bg-(--control-surface) px-4 text-sm font-semibold"
          @click="showMore">Ver más clases</NavigationButton>
      </div>
    </section>
  </main>
  <WeaponDetail ref="detail" :catalog-id="catalogId" />
</template>
